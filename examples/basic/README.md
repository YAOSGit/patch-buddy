# Basic Usage

This example shows the core patch-buddy workflow.

## Setup

```bash
# Create a sample file
echo 'const port = 3000;' > config.ts

# Save the baseline
patch-buddy init config.ts

# Make changes
echo 'const port = 4000;' > config.ts

# Snapshot the diff
patch-buddy snap config.ts -n "fix-port"

# View patches
patch-buddy list

# Revert to original
patch-buddy revert config.ts

# Re-apply
patch-buddy apply config.ts
```

## What Happened

1. `init` saved a copy of config.ts as `.patches/config.ts/.baseline`
2. `snap` computed the diff between baseline and current, stored it as `.patches/config.ts/001-fix-port.patch`, then deleted `.baseline`
3. `list` shows all tracked patches and their status
4. `revert` reverse-applied the patch to restore the original content
5. `apply` forward-applied the patch to restore the modified content
