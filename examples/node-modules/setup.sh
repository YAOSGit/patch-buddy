#!/usr/bin/env bash
set -e

CLI="../../dist/cli.js"

echo "=== patch-buddy: node_modules patching (rebuild from scratch) ==="

# Clean up prior state
rm -rf .patches node_modules

# Simulate a dependency installation
mkdir -p node_modules/some-lib/dist
echo 'export function calculate(a, b) {
	return a + b;
}' > node_modules/some-lib/dist/index.js

echo "1. 'Installed' some-lib:"
cat node_modules/some-lib/dist/index.js

# Save baseline
node "$CLI" init node_modules/some-lib/dist/index.js
echo ""
echo "2. Baseline saved"

# Apply the null-check fix
echo 'export function calculate(a, b) {
	if (typeof a !== "number" || typeof b !== "number") {
		throw new TypeError("Expected numbers");
	}
	return a + b;
}' > node_modules/some-lib/dist/index.js

echo ""
echo "3. Applied null-check fix:"
cat node_modules/some-lib/dist/index.js

# Snapshot
node "$CLI" snap node_modules/some-lib/dist/index.js -n "null-check-fix"
echo ""
echo "4. Patch created"

echo ""
echo "=== Done. Run 'patch-buddy-tui' (or 'node ../../dist/tui.js') to explore in the TUI ==="
