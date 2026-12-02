// Build entry: executes the user script (src/main.ts), then writes the
// recorded intents to dist/intents.json for `ntn notion-as-code apply`.
import { mkdirSync, writeFileSync } from "node:fs";
import { setIntentHandler } from "./notion";

const intents: unknown[] = [];
setIntentHandler(intent => intents.push(intent));
// Dynamic import so the handler is installed before the script runs.
await import("../main");

mkdirSync("dist", { recursive: true });
writeFileSync("dist/intents.json", JSON.stringify(intents, null, 2));
