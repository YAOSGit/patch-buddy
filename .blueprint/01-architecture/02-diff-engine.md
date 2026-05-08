---
title: Diff Engine
teleport:
  file: src/utils/diff/index.ts
  line: 1
actions:
  - label: Run diff tests
    command: npx vitest run -c vitest.unit.config.ts src/utils/diff/index.test.ts
validate:
  command: npx vitest run -c vitest.unit.config.ts src/utils/diff/index.test.ts --reporter=silent 2>&1 | grep -q "pass"
  hint: All diff tests must pass before moving on
required: true
---

patch-buddy implements its own unified diff engine rather than shelling out to `diff`. The engine is entirely in `src/utils/diff/index.ts` and exposes two functions: `createPatch` and `applyPatch`.

**Why a custom implementation?** Shelling out to `diff` or `patch` would make the tool platform-dependent and harder to test. A pure TypeScript implementation runs identically on macOS, Linux, and Windows and can be unit-tested with plain string inputs.

**`createPatch(fileName, original, modified)`** — the creation path:

1. Splits both strings on `\n` to get line arrays.
2. Calls `computeHunks`, which in turn calls `computeLCS`.
3. `computeLCS` builds a standard dynamic-programming LCS table (`dp[i][j]`), then backtracks to produce two boolean arrays — `matched[0]` marks which old lines are unchanged, `matched[1]` marks which new lines are unchanged.
4. `computeHunks` walks both line arrays in lock-step. Matched lines become context lines (` `), unmatched old lines become deletions (`-`), unmatched new lines become additions (`+`).
5. Change positions are grouped into ranges that share a 3-line context window (the `CONTEXT = 3` constant), merging adjacent or overlapping windows into a single hunk.
6. The final output is a standard `--- a/...` / `+++ b/...` header followed by `@@ -old,count +new,count @@` hunk headers.

**`applyPatch(content, patch)`** — the application path:

1. `parseHunks` scans the patch string for `@@` lines, converts 1-based line numbers to 0-based indices, and collects the hunk body lines.
2. For each hunk, `applyPatch` verifies that the context and deletion lines match the actual file content. If any line does not match, it returns `null` — the caller (the watcher and `applyStack`) treats `null` as a conflict signal.
3. On successful verification it splices the new lines into the line array and adjusts an `offset` accumulator so subsequent hunks land at the correct position.

The `null` return on conflict is intentional — it lets callers distinguish between "patch applied cleanly", "content was already correct" (empty diff), and "patch cannot be applied" without exceptions.
