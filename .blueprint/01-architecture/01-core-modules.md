---
title: Core Modules
teleport:
  file: src/core/Manifest/index.ts
  line: 1
actions:
  - label: Run Manifest tests
    command: npx vitest run -c vitest.unit.config.ts src/core/Manifest/index.test.ts
---

`src/core/Manifest/index.ts` is the persistence layer for the entire tool. Every subcommand that reads or mutates patch state goes through these six functions:

**`loadManifest(projectRoot)`** — reads `.patches/manifest.json` if it exists, parses it with `ManifestSchema`, and returns the result. If the file does not exist it returns an empty manifest (`{ files: {} }`). This makes it safe to call on an uninitialized project.

**`saveManifest(projectRoot, manifest)`** — serialises the manifest to JSON (tab-indented for git-friendly diffs) and writes it atomically. It also ensures the `.patches/` directory exists first.

**`addPatch(manifest, slug, targetPath, input)`** — pure function. Takes the current manifest and returns a new one with a `PatchEntry` appended to the correct `FileEntry`. If this is the first patch for a file, the `FileEntry` is created. The entry is always initialised with `enabled: true` and `status: 'active'`.

**`dropPatch(manifest, patchId)`** — pure function. Finds the entry by ID across all slugs, removes it, and cleans up the `FileEntry` entirely if its `patches` array becomes empty. Returns `null` if the ID is not found.

**`togglePatch(manifest, patchId)`** — pure function. Flips `enabled` and synchronises `status` — toggling on sets `status` to `'active'`, toggling off sets it to `'disabled'`. This is the mechanism behind both `patch-buddy toggle` and the `t` key in the TUI.

**`findPatchById(manifest, patchId)`** — lookup helper used by commands that need both the slug and the `PatchEntry` for a given ID.

The pattern throughout is immutability: none of these functions mutate their inputs. Each returns a new manifest object, keeping side effects confined to `loadManifest` / `saveManifest`.
