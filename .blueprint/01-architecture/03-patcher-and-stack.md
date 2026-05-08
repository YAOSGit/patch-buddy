---
title: Patcher and Stack
teleport:
  file: src/core/Patcher/index.ts
  line: 15
  highlight: createSnapshot
actions:
  - label: Run Patcher tests
    command: npx vitest run -c vitest.unit.config.ts src/core/Patcher/index.test.ts
---

`src/core/Patcher/index.ts` coordinates the three operations that require both the diff engine and the filesystem: ID generation, snapshot creation, and stack application.

**`getNextPatchId(existingFiles)`** — scans the filenames already present in a patch directory (e.g. `["001-dark-mode.patch", "002-verbose-logging.patch"]`), parses the numeric prefix, and returns the next ID zero-padded to three digits. This gives every patch store a stable, sortable ordering without a global counter.

**`createSnapshot(input)`** — this is where `snap` lands after the CLI validates its arguments. It calls `createPatch` from the diff engine with the baseline and current content. If the diff is empty (no changes), it returns `null` and no file is written — snapping an unchanged file is a no-op by design. Otherwise it writes `<patchId>-<patchName>.patch` into the patch directory and returns the written path. The filename encodes both the ordering ID and the human-readable name so the directory is self-documenting without consulting the manifest.

**`applyStack(baseContent, patches)`** — the LIFO application engine. It takes the baseline content and an ordered array of `PatchStackEntry` objects (each carrying an `enabled` flag and a `diff` string). It walks the array in order, skipping disabled patches and empty diffs, and calls `applyPatch` for each enabled one. If `applyPatch` returns `null`, it immediately returns `{ content, failedAt: i }` — the content at the point of failure, plus the index of the offending patch. A clean run returns `{ content, failedAt: null }`.

**The LIFO model matters.** Patches are applied in the order they were created. If patch `002` modifies lines that `001` already changed, both can coexist as long as `001` is applied first. Disabling `001` while `002` is still enabled will typically cause `002` to fail (`applyPatch` returns `null`), which the watcher surfaces as a `conflicted` status. This predictable failure mode is better than silently producing corrupted output.
