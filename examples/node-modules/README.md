# Patching node_modules

Use patch-buddy to persist changes to dependencies that survive `npm install`.

## Workflow

```bash
# You found a bug in a dependency and need a quick fix
patch-buddy init node_modules/some-lib/dist/index.js

# Make your fix in the dependency source
vim node_modules/some-lib/dist/index.js

# Snapshot the fix
patch-buddy snap node_modules/some-lib/dist/index.js -n "fix-null-check"

# Start the watcher — it will re-apply after npm install
patch-buddy watch
```

## How It Works

When `npm install` overwrites `node_modules/some-lib/dist/index.js`, the watcher detects the change and forward-applies your patch on the fresh file. If the patch fails to apply cleanly (e.g., new version changed the code), it marks the patch as "conflicted" so you can review and update it.

## Tips

- Use `--conflict-markers` on watch to get git-style markers in the file on failure
- Toggle patches off temporarily with `patch-buddy toggle <id>` when testing without the fix
- Stack multiple patches on the same file — they apply in numeric order (001, 002, ...)
