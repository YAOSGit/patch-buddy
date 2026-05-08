# Patching node_modules

Pre-built example showing how to persist a fix to a dependency file across `npm install` cycles.

## Launch the TUI

```bash
cd examples/node-modules
patch-buddy-tui
```

You'll see `node_modules/some-lib/dist/index.js` tracked with one active patch (`001-null-check-fix`).

## Or Rebuild from Scratch

```bash
bash setup.sh
```

## What's Here

- `node_modules/some-lib/dist/index.js` — The dependency file with the null-check fix applied
- `.patches/manifest.json` — Tracks the patched file
- `.patches/node_modules-some-lib-dist-index.js/001-null-check-fix.patch` — The unified diff

## How It Works

When `npm install` overwrites `node_modules/some-lib/dist/index.js`, re-run `patch-buddy apply` (or use the watcher) to forward-apply your patch on the fresh file. If the patch fails to apply cleanly because a new version changed the code, it marks the patch as "conflicted" so you can review and update it.

## Tips

- Use `--conflict-markers` on watch to get git-style markers in the file on failure
- Toggle patches off temporarily with `patch-buddy toggle <id>` when testing without the fix
- Stack multiple patches on the same file — they apply in numeric order (001, 002, ...)
