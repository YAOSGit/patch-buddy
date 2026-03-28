# Using Git as Baseline

Skip the `init` step by using `--git` to diff against HEAD.

## Workflow

```bash
# You already have a file tracked in git
# Make your temporary changes
vim src/config/db.ts

# Snapshot directly against HEAD — no init needed
patch-buddy snap src/config/db.ts -n "dev-override" --git

# View the patch
patch-buddy list src/config/db.ts

# After a git pull overwrites your changes, re-apply
patch-buddy apply src/config/db.ts
```

## When to Use

- When the file is already tracked in git and you want to skip `init`
- When you want to capture changes relative to the committed version
- Useful for config files that you modify locally but don't want to commit
