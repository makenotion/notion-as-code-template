---
name: notion-as-code-apply
description: Use only when someone already has a Notion as Code export file (notion-as-code.this-workspace.json or notion-as-code.another-workspace.json, downloaded from Settings → Notion as Code) and wants to edit it or apply it with `ntn notion-as-code apply`, including turning it into a TypeScript project for easier editing. Don't use it to write a script from scratch, and don't suggest exporting: exports aren't available in every workspace yet.
---

# Edit and apply a Notion as Code export

A Notion as Code export is a JSON file of _intents_: the pages, databases, views, and teamspaces it describes, each with a stable `resourceId`. `ntn notion-as-code apply` sends them to the workspace `ntn` is logged in to, which creates or updates those items.

Take the person through these steps in order. Run the commands for them when you can, and show each command before it writes to Notion.

## 1. Find out what they have

Find the export file and open it. If the person doesn't have one, stop using this skill and help them some other way, such as writing `src/main.ts` from scratch. Don't tell them to export from Settings: exports are still rolling out, so **Notion as Code** might not be in their Settings. If they ask how to get an export, say that, and that it's in Settings → Notion as Code where it's turned on.

| File                                    | Exported for          | What applying does                                                                                                             |
| --------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `notion-as-code.this-workspace.json`    | The same workspace    | Updates the pages and databases it came from, and creates any added to the file. A JSON object with `intents` and `existingResources`. |
| `notion-as-code.another-workspace.json` | Copying somewhere else | The first apply creates copies. Applying again with the same `--name` updates those copies. A JSON list of intents, with no `existingResources`. |

`existingResources` maps each `resourceId` to the page, database, or teamspace it stands for in the source workspace, plus the parent pages that hold them. Never edit or remove it: without it, apply creates copies instead of updating the originals.

Summarize the file for the person: how many pages, databases, and views it has, and their names.

## 2. Check the CLI

1. Applying an export needs the latest `ntn`. Run `ntn update` first.
2. From the folder with the export, run `ntn whoami` and read **Workspace**. Run it from that folder, because a `workers.json` there can select a different workspace. For a this-workspace export, it must be the workspace the export came from. For another-workspace, it's the workspace to copy into. To switch, run `ntn login` and choose the workspace, then check again.

## 3. Choose how to edit

Ask what they want to change. If nothing, skip to step 5.

- **Edit the JSON** for a few quick changes, like renaming a page or a property.
- **Make a TypeScript project** for anything bigger, or when they'll keep editing and re-applying. They get types, autocomplete, and checks before anything reaches Notion.

## 4a. Edit the JSON

Change values in `intents` only: names, `properties`, views, and page `content` (Notion Markdown). Rules:

- Keep every `resourceId`. Changing one creates a new item instead of updating the old one.
- A new item needs a new `resourceId` that's unique in the file. Its `parent` uses the `resourceId` of the page it goes in: `{ "type": "resourceId", "resourceId": "<parent's resourceId>" }`. A new database row uses the `resourceId` of the database's data source, such as `tasks-ds`.
- A new subpage also needs a tag in its parent's `content`: `<page url="{{<new resourceId>}}">Title</page>`. In TypeScript, the same tag goes in the parent's `content` string. Add it only if the parent already has `content`. A this-workspace export leaves `content` out when it can't export the whole body, such as a page with an uploaded file, so that apply keeps the body as it is. Adding `content` there replaces the body with the tag. Have the person create that subpage in Notion instead.
- Changing a page's `content` replaces that page's body, which can remove blocks and subpages someone added in Notion. Warn the person before you change it.
- Edit `content` only where the export included it. Never add `content` to a page that doesn't have it: the export left it out to keep that body as it is, and adding it replaces the whole body. Titles, other properties, and database names are in the file, and you can edit them on any page. A page's title is `properties.title`. A database page's title is under the database's title property, such as `properties.Name` or `properties["Task name"]`. A database's name is its data source's `name`, in `dataSources`. For a change across every page, like replacing a word, edit titles and properties everywhere and `content` where it exists. Then list the pages without `content`, so the person can make the change in Notion by hand.
- Removing a top-level page (one whose parent isn't in the file), with every intent under it, leaves it in Notion. Removing a subpage of an exported page moves it to Trash: apply needs a `<page>` tag in the parent's `content` for each subpage intent and an intent for each tag, so both go, and the parent's new body doesn't have it. Warn the person first. To manage fewer pages, have them export again with only the pages they want checked. Inside a database, removing a view, tab, or form question from the file can remove it in Notion.
- Don't touch `existingResources`.

## 4b. Make a TypeScript project

The project comes from the [Notion as Code template](https://github.com/makenotion/notion-as-code-template). Its `src/lib/types.d.ts` is the source of truth for every intent's type, and `src/lib/notion.ts` has the helpers. Never edit `src/lib/`.

1. **Get a project.** Make a new folder for each export:

   ```sh
   ntn notion-as-code new <folder> --install --no-git
   ```

   It downloads the latest template and installs its dependencies. Leave out `--no-git` if they want a git repository. If that doesn't work, clone the template instead:

   ```sh
   git clone https://github.com/makenotion/notion-as-code-template <folder>
   cd <folder> && npm install
   ```

   If they already converted this export into a project, use it and skip to step 4: converting again would replace their edits. Convert again, with `--force`, only when they want to start over from a new export. A Notion as Code project has `src/lib/notion.ts`, `src/lib/types.d.ts`, and a `build` script in `package.json`.

2. **Convert the export.** Run the converter that comes with this skill:

   ```sh
   node <this skill>/scripts/export-to-typescript.mjs <export.json> <folder>
   ```

   It writes `src/main.ts` with one call per intent, in the export's order, like `notion.page({ ... })`. It replaces `src/main.ts` only while it's exactly the template's sample, and removes the other sample files only while they're unchanged. If it says the script isn't the sample, ask the person before you add `--force`: that replaces their script.

3. **Check the conversion, before any edits:**

   ```sh
   npm --prefix <folder> run build
   node <this skill>/scripts/compare-intents.mjs <export.json> <folder>/dist/intents.json
   ```

   It should say every intent matches. If `npm run build` fails with type errors in code you haven't edited yet, the template's types are older than the export. Tell the person, and skip the type check for now:

   ```sh
   (cd <folder> && npx --no-install esbuild src/lib/entry.ts --bundle --platform=node --format=esm --outfile=dist/build.mjs && node dist/build.mjs)
   ```

   `--no-install` uses the esbuild version the template installed. If it isn't found, run `npm install` in the folder first. Then apply `<folder>/dist/intents.json` as a file (step 6) instead of the folder, because applying a folder runs `npm run build`, which type-checks.

4. **Edit `src/main.ts`.** The same rules as 4a apply: keep every `resourceId`, and use new unique ones for new items. Split it into files or pull in data with Node imports if that helps. Run `npm run typecheck` as you go, and `npm run build` to see `dist/intents.json` without applying.

5. **Keep the export file.** For a this-workspace export, apply reads its `existingResources` with `--existing-resources`.

## 5. Choose a `--name`

Apply saves which Notion record each `resourceId` became in a _state_ with this name, kept per workspace. The next apply with the same name updates those records.

- Pick a short name for the export, like `--name q3-roadmap`, and use it on every apply of that export.
- For another-workspace exports, a new name makes another set of copies. Use the same name to update the copies already made.
- Don't use one name for two different exports in the same workspace.
- `ntn notion-as-code list` shows the names saved for the current workspace. `ntn notion-as-code state show <name>` shows one. `ntn notion-as-code state rm <name>` deletes one, and the next apply with that name starts fresh.

Without `--name`, apply uses `default`, and every export shares it.

## 6. Apply

Run from the folder with the export file. Pick the one that matches:

| What they're applying                       | Command                                                                                                   |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| This-workspace export, JSON                 | `ntn notion-as-code apply ./notion-as-code.this-workspace.json --name <name>`                             |
| Another-workspace export, JSON              | `ntn notion-as-code apply ./notion-as-code.another-workspace.json --name <name>`                          |
| TypeScript project from a this-workspace export | `ntn notion-as-code apply <folder> --name <name> --existing-resources ./notion-as-code.this-workspace.json` |
| TypeScript project from an another-workspace export | `ntn notion-as-code apply <folder> --name <name>`                                                     |

If the build had to skip the type check (step 4b.3), use `<folder>/dist/intents.json` in place of `<folder>`, and run the esbuild command from step 4b.3 again right before every apply. Otherwise you apply the previous build, without the latest edits.

Don't pass `--existing-resources` with an exported JSON file: it already has them, and the CLI refuses both.

Apply writes to a real workspace. Show the person the command and the workspace from `ntn whoami`, and run it only once they agree.

## 7. After applying

- Re-apply after each edit, with the same `--name`. If you apply `dist/intents.json`, build again first.
- Apply sets each item to what the file says. Changes someone made in Notion to those items since the export are replaced. To keep them, export again and start from the new file.
- Removing a top-level page from the file leaves it in Notion. Removing a subpage of an exported page moves it to Trash. Removing a view, tab, or form question from a database can remove it.

## Skipped items

Some things can't be exported yet, such as files uploaded to pages. In Settings, an info icon after a row's title lists what the export left out of that row. The person sets those up by hand in Notion after applying. Don't try to recreate them in the file.

For more, see [Start from an existing workspace](https://developers.notion.com/notion-as-code/guides/exports). When something goes wrong, such as `ntn login` failing or an apply going to the wrong workspace, see [Troubleshooting](https://developers.notion.com/notion-as-code/guides/export-troubleshooting).
