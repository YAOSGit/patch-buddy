---
title: The Patch Store
teleport:
  file: src/types/Manifest/index.ts
  line: 1
---

Every patch lives under a `.patches/` directory at the project root. The layout is:

```
.patches/
  manifest.json
  src__config__settings-ts/
    001-dark-mode.patch
    002-verbose-logging.patch
  src__app__main-ts/
    001-feature-flag.patch
```

**The slug system.** File paths are unsuitable as directory names (slashes, dots). patch-buddy converts `src/config/settings.ts` to `src__config__settings-ts` — forward slashes become `__`, dots and other punctuation are dropped or replaced. This slug is both the directory name under `.patches/` and the key in `manifest.json`.

**manifest.json.** A single JSON file describes the entire patch universe for the project. Its shape is defined by the Zod schemas in `src/types/Manifest/index.ts`:

- `ManifestSchema` — a `files` record keyed by slug
- `FileEntrySchema` — `targetPath` (the original relative path) + `patches` array
- `PatchEntrySchema` — `id`, `name`, `enabled`, `status` (`active | disabled | conflicted`), `originalHash` (SHA of the baseline content at snap time), and `createdAt`

**Why Zod?** The manifest is read from disk at every CLI invocation and by the watcher on every file-change event. Zod guarantees that a corrupted or hand-edited manifest surfaces a clear parse error rather than a silent type mismatch at runtime.

**The patch files themselves** are standard unified diffs with `--- a/<file>` / `+++ b/<file>` headers and `@@ … @@` hunk markers. They are human-readable and can be applied manually with `patch -p1` if needed.
