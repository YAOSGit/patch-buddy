# Using Git as Baseline

Example showing how to skip the `init` step by using `--git` to diff against HEAD.

## Setup Required

This example requires a git repository, so there is no pre-built `.patches/` state. Run `setup.sh` first:

```bash
cd examples/git-baseline
bash setup.sh
```

Then launch the TUI:

```bash
patch-buddy-tui
```

You'll see `db-config.ts` tracked with one active patch (`001-local-dev`).

## What the Workflow Does

1. A `db-config.ts` file is committed to git with production settings
2. Local dev overrides are applied to the file (not committed)
3. `snap --git` diffs the working file against the committed HEAD — no `init` needed
4. The TUI shows the tracked file and its patch

## When to Use `--git`

- When the file is already tracked in git and you want to skip `init`
- When you want to capture changes relative to the committed version
- Useful for config files you modify locally but never commit
