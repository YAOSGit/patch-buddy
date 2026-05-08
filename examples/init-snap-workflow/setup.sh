#!/usr/bin/env bash
set -e

CLI="../../dist/cli.js"

echo "=== patch-buddy: init-snap workflow (rebuild from scratch) ==="

# Clean up prior state
rm -rf .patches config.ts

# Create the original file
echo 'export const config = {
	port: 3000,
	host: "localhost",
	debug: false,
};' > config.ts

echo "1. Created config.ts (original)"
cat config.ts

# Save baseline
node "$CLI" init config.ts
echo ""
echo "2. Baseline saved"

# Apply dev overrides
echo 'export const config = {
	port: 4000,
	host: "0.0.0.0",
	debug: true,
};' > config.ts

echo ""
echo "3. Applied dev overrides to config.ts"
cat config.ts

# Snapshot
node "$CLI" snap config.ts -n "dev-overrides"
echo ""
echo "4. Patch created"

echo ""
echo "=== Done. Run 'patch-buddy-tui' (or 'node ../../dist/tui.js') to explore in the TUI ==="
