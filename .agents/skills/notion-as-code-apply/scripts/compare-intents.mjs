#!/usr/bin/env node
// Checks that a built project gives the same intents as the export it came from.
//
// Usage: node compare-intents.mjs <export.json> <project-dir>/dist/intents.json
//
// Run it right after converting, before any edits. Key order doesn't matter.

import { existsSync, readFileSync } from "node:fs"

const [exportPath, builtPath] = process.argv.slice(2)
if (!exportPath || !builtPath) {
	console.error("Usage: node compare-intents.mjs <export.json> <dist/intents.json>")
	process.exit(1)
}

if (!existsSync(builtPath)) {
	console.error(`${builtPath} doesn't exist. Build the project first, and fix any build errors.`)
	process.exit(1)
}

const exported = JSON.parse(readFileSync(exportPath, "utf8"))
const expected = Array.isArray(exported) ? exported : exported.intents
const actual = JSON.parse(readFileSync(builtPath, "utf8"))
if (!Array.isArray(expected)) {
	console.error(`${exportPath} has no intents list.`)
	process.exit(1)
}
if (!Array.isArray(actual)) {
	console.error(`${builtPath} isn't a list of intents. Build the project again.`)
	process.exit(1)
}

const differences = []
const length = Math.max(expected.length, actual.length)
for (let index = 0; index < length; index++) {
	if (canonical(expected[index]) !== canonical(actual[index])) {
		const resourceId = expected[index]?.resourceId ?? actual[index]?.resourceId
		differences.push(`intent ${index} (${resourceId ?? "no resourceId"})`)
	}
}

if (differences.length > 0) {
	console.error(
		`${differences.length} of ${length} intents differ:\n${differences.slice(0, 20).join("\n")}`,
	)
	process.exit(1)
}
console.log(`All ${length} intents match.`)

/** JSON with object keys sorted, so key order doesn't count as a difference. */
function canonical(value) {
	return JSON.stringify(value, (_key, item) =>
		item !== null && typeof item === "object" && !Array.isArray(item)
			? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b)))
			: item,
	)
}
