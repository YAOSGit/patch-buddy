---
title: What is patch-buddy?
teleport:
  file: src/app/cli.ts
  line: 1
---

patch-buddy is a **universal volatile state manager**. The core idea: you should be able to layer named, toggleable patches on top of any file in your project — and have those patches rehydrate automatically whenever the file changes — without touching your git history or your build pipeline.

Think of it as a transparent override system. You `init` a file to record its baseline, then `snap` changes into named patches. Each patch is stored as a unified diff alongside a manifest that tracks IDs, names, enabled/disabled state, and conflict status. At any point you can toggle a patch off to restore the unpatched state, or let the watcher keep the file in its patched form as you edit.

**The central abstraction is the patch layer stack.** Every file can carry multiple patches, applied in LIFO order. Enabling and disabling individual layers is non-destructive — the baseline content is never overwritten.

This entry point, `src/app/cli.ts`, wires together every subcommand:

- `init` — record the baseline for a file
- `snap` — diff current content against the baseline and store a named patch
- `list` — show all patches grouped by file
- `toggle` / `drop` — manage individual patches
- `apply` — replay all enabled patches once (one-shot mode)
- `revert` — restore a file to its unpatched state
- `watch` — run the continuous rehydration watcher in the foreground

The description string on line 28 captures the intent precisely: *"persistent, toggleable patch layers for any file"*.
