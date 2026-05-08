# Init-Snap Workflow

Pre-built example showing the core patch-buddy workflow with one patched config file.

## Launch the TUI

```bash
cd examples/init-snap-workflow
patch-buddy-tui
```

You'll see one tracked file (`config.ts`) with one active patch (`001-dev-overrides`).

## Or Rebuild from Scratch

```bash
bash setup.sh
```

## What's Here

- `config.ts` — A config file with dev overrides applied
- `.patches/manifest.json` — Tracks the patched file
- `.patches/config.ts/001-dev-overrides.patch` — The unified diff

## What the Workflow Does

1. `init` saves a copy of `config.ts` as a baseline snapshot
2. Changes are made to the file (port, host, debug flag)
3. `snap` computes the diff between the baseline and the current file, stores it as a numbered `.patch`, then discards the baseline
4. The TUI shows the tracked file, its patches, and lets you apply/revert interactively
