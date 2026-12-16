#!/usr/bin/env node
// Turns a Notion as Code export (the JSON file from Settings → Notion as Code)
// into src/main.ts in a Notion as Code TypeScript project, one call per intent,
// in the export's order. Building the project gives back the same intents.
//
// Usage: node export-to-typescript.mjs <export.json> <project-dir> [--force]
//
// The project must come from the template
// (https://github.com/makenotion/notion-as-code-template), so it has
// src/lib/notion.ts. Without --force, it replaces src/main.ts only while it's
// still exactly the template's sample, and removes the other sample files only
// while they're unchanged too.

import { createHash } from "node:crypto"
import {
	existsSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs"
import { basename, join } from "node:path"

const HELPERS = {
	space: "space",
	teamspace: "teamspace",
	group: "group",
	page: "page",
	custom_agent: "customAgent",
	user_ref: "userRef",
}
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/
// SHA-256 of the template's sample files. Update them when the sample changes.
const SAMPLE_HASHES = {
	"src/main.ts": "0bc317c5e1113532089556caa39149c638ef1c4001bb4d2cd6ad0baac200693e",
	"src/content.ts": "4e667b625dfa4cac3cff44232dd23af8ee8d66fe9328fd51c796718ddee41b11",
	"src/data/sample-projects.json":
		"545aa2a2a951348762bfb2b84b4ca897172b8c7e98ea8c1b43dceb611de0ea5d",
}

const args = process.argv.slice(2)
const force = args.includes("--force")
const [exportPath, projectDir] = args.filter(arg => arg !== "--force")
if (!exportPath || !projectDir) {
	fail("Usage: node export-to-typescript.mjs <export.json> <project-dir> [--force]")
}
if (!existsSync(join(projectDir, "src/lib/notion.ts"))) {
	fail(
		`${projectDir} isn't a Notion as Code project: it has no src/lib/notion.ts. Create one with \`ntn notion-as-code new ${projectDir}\`.`,
	)
}

const exported = JSON.parse(readFileSync(exportPath, "utf8"))
const intents = Array.isArray(exported) ? exported : exported.intents
if (!Array.isArray(intents)) {
	fail(`${exportPath} has no intents list.`)
}

const mainPath = join(projectDir, "src/main.ts")
const replacingSample = isUnchangedSample("src/main.ts")
if (existsSync(mainPath) && !replacingSample && !force) {
	fail(`${mainPath} isn't the template's sample. Pass --force to replace it.`)
}

const calls = intents.map(intent => {
	const { type, ...rest } = intent
	if (type === "database") {
		return databaseCall(intent)
	}
	return Object.hasOwn(HELPERS, type)
		? `notion.${HELPERS[type]}(${literal(rest, 0)});`
		: rawCall(intent)
})
const header = `/**
 * Generated from ${basename(exportPath)}. Each call records one intent,
 * in the export's order, so building this project gives back the export's
 * intents.
 *
 * Edit names, properties, views, and page content freely. Keep every
 * resourceId: changing one creates a new item instead of updating it.
 */
`
writeFileSync(
	mainPath,
	`${header}\nimport * as notion from "./lib/notion";\n\n${calls.join("\n\n")}\n`,
)
if (replacingSample) {
	for (const file of ["src/content.ts", "src/data/sample-projects.json"]) {
		if (isUnchangedSample(file)) {
			rmSync(join(projectDir, file))
		}
	}
	const dataDir = join(projectDir, "src/data")
	if (existsSync(dataDir) && readdirSync(dataDir).length === 0) {
		rmSync(dataDir, { recursive: true })
	}
}

const bindings = Array.isArray(exported) ? {} : (exported.existingResources ?? {})
const bindingCount = Object.keys(bindings).length
console.log(`Wrote ${intents.length} intents to ${mainPath}.`)
if (bindingCount > 0) {
	console.log(
		`${basename(exportPath)} binds ${bindingCount} resourceIds to existing records. Keep the file, and apply with --existing-resources ${exportPath}.`,
	)
}

function isUnchangedSample(file) {
	const path = join(projectDir, file)
	return (
		existsSync(path) &&
		createHash("sha256").update(readFileSync(path)).digest("hex") === SAMPLE_HASHES[file]
	)
}

/**
 * `notion.database` always records `dataSources`, and takes `selectable` only
 * as an option, so use those forms only when they record the same intent.
 */
function databaseCall(intent) {
	const { type: _type, selectable, ...args } = intent
	if (!Array.isArray(args.dataSources)) {
		return rawCall(intent)
	}
	return selectable === undefined
		? `notion.database(${literal(args, 0)});`
		: `notion.database(${literal(args, 0)}, ${literal({ selectable }, 0)});`
}

function rawCall(intent) {
	return `notion.intent(${literal(intent, 0)} satisfies notion.NotionAsCodeIntent);`
}

/** A TypeScript literal for a JSON value, with multi-line strings as template literals. */
function literal(value, depth) {
	const indent = "\t".repeat(depth + 1)
	const closing = "\t".repeat(depth)
	if (typeof value === "string") {
		// Writing the file would replace a lone surrogate, so keep JSON escapes for those.
		return value.includes("\n") && !LONE_SURROGATE.test(value)
			? templateLiteral(value)
			: JSON.stringify(value)
	}
	if (Array.isArray(value)) {
		if (value.length === 0) {
			return "[]"
		}
		const items = value.map(item => `${indent}${literal(item, depth + 1)},`)
		return `[\n${items.join("\n")}\n${closing}]`
	}
	if (value !== null && typeof value === "object") {
		const entries = Object.entries(value)
		if (entries.length === 0) {
			return "{}"
		}
		const lines = entries.map(
			([key, item]) => `${indent}${propertyKey(key)}: ${literal(item, depth + 1)},`,
		)
		return `{\n${lines.join("\n")}\n${closing}}`
	}
	return JSON.stringify(value)
}

function templateLiteral(value) {
	const escaped = value
		.replaceAll("\\", "\\\\")
		.replaceAll("`", "\\`")
		.replaceAll("${", "\\${")
		// Template literals turn CRLF into LF, so keep \r as an escape.
		.replaceAll("\r", "\\r")
	return `\`${escaped}\``
}

function propertyKey(key) {
	// `__proto__: value` sets the prototype instead of adding a key.
	if (key === "__proto__") {
		return '["__proto__"]'
	}
	return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)
}

function fail(message) {
	console.error(message)
	process.exit(1)
}
