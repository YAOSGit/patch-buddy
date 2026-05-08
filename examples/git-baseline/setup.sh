#!/usr/bin/env bash
set -e

CLI="../../dist/cli.js"

echo "=== patch-buddy: git baseline workflow ==="

# This example requires a git repository.
# It uses --git to diff against HEAD instead of a saved baseline.

# Clean up prior state
rm -rf .patches db-config.ts

# Initialize a git repo in this directory (if not already one)
if [ ! -d ".git" ]; then
	git init -q
	git config user.email "demo@example.com"
	git config user.name "Demo"
fi

# Create and commit a production config
echo 'export const db = {
	host: "db.production.internal",
	port: 5432,
	ssl: true,
};' > db-config.ts

git add db-config.ts
git commit -q -m "add db config" 2>/dev/null || git commit -q --allow-empty -m "add db config"

echo "1. Committed db-config.ts (production settings)"
cat db-config.ts

# Apply local dev overrides (do NOT commit these)
echo 'export const db = {
	host: "localhost",
	port: 5432,
	ssl: false,
};' > db-config.ts

echo ""
echo "2. Modified for local dev (not committed):"
cat db-config.ts

# Snap using git HEAD as baseline — no init needed
node "$CLI" snap db-config.ts -n "local-dev" --git
echo ""
echo "3. Patch created using git HEAD as baseline"

echo ""
echo "=== Done. Run 'patch-buddy-tui' (or 'node ../../dist/tui.js') to explore in the TUI ==="
echo "Note: Run 'node \$CLI revert db-config.ts' to restore production settings."
