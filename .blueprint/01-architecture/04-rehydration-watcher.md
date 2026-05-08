---
title: Rehydration Watcher
teleport:
  file: src/commands/watch.ts
  line: 1
---

`src/commands/watch.ts` implements the continuous rehydration loop — the feature that makes patch-buddy feel transparent during active development.

**What rehydration means.** When you edit a patched file and save it, the file reverts to the unpatched state (your editor wrote raw content). The watcher detects the change, re-applies the enabled patch stack on top of the new content, and writes the result back. From your perspective the patched state is always present; you never have to remember to re-apply patches after editing.

**Self-trigger prevention.** The watcher's own writes would trigger another change event, causing an infinite loop. patch-buddy prevents this with `expectedHashes` — a `Map<string, string>` that stores the SHA of the content it just wrote. When a change event fires, it computes the hash of the current file content. If it matches an entry in `expectedHashes`, the event is recognised as a self-write and skipped. The entry is then deleted so the next genuine edit is still processed.

The hash function comes from `src/core/Hash/index.ts` (`hashContent`).

**The event handler flow (lines 41–103):**

1. Re-load the manifest from disk — this ensures the watcher always sees the latest patch state even if you toggled or dropped a patch via a separate CLI invocation while the watcher was running.
2. Find the `FileEntry` for the changed path.
3. Read the file, compute its hash, check `expectedHashes`.
4. Reconstruct the `PatchStackEntry` array by reading `.patch` files from disk.
5. Call `applyStack`. If `failedAt` is non-null, mark the patch as `conflicted` in the manifest and optionally write git-style conflict markers (`<<<<<<< CURRENT` / `>>>>>>> PATCHED`) when `--conflict-markers` is set.
6. If the patched content differs from what was on disk, write it back and record its hash in `expectedHashes`.
7. Save the (possibly updated) manifest.

**Why is `watch` a foreground process rather than a daemon?** Keeping it in the foreground makes the lifecycle explicit — the watcher stops when you `Ctrl-C`. The TUI dashboard starts its own embedded watcher via `WatcherProvider`, so the daemon extraction is deferred until a use case requiring background operation emerges.
