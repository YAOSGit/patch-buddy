---
title: Try the CLI
actions:
  - label: Show CLI help
    command: node dist/cli.js --help
  - label: Init + snap workflow (temp file)
    command: >
      cd /tmp &&
      mkdir -p pb-demo &&
      echo "hello world" > pb-demo/demo.txt &&
      node /Users/ygorbarros/Desktop/YAOS-git/patch-buddy/dist/cli.js init pb-demo/demo.txt &&
      echo "hello patch-buddy" > pb-demo/demo.txt &&
      node /Users/ygorbarros/Desktop/YAOS-git/patch-buddy/dist/cli.js snap pb-demo/demo.txt --name my-first-patch &&
      node /Users/ygorbarros/Desktop/YAOS-git/patch-buddy/dist/cli.js list
validate:
  command: node dist/cli.js --help 2>&1 | grep -q "patch-buddy"
  hint: Run `npm run build` first to produce dist/cli.js
---

The fastest way to see patch-buddy in action is the `init` → `snap` → `list` loop.

**Step 1 — init.** Running `patch-buddy init <file>` reads the file as it currently stands and stores it as the baseline inside `.patches/<slug>/`. No patch is created yet; this is just bookkeeping.

**Step 2 — snap.** After you edit the file, `patch-buddy snap <file> --name <name>` diffs the current content against the stored baseline and writes a `.patch` file. The patch ID is auto-incremented (`001`, `002`, …) and the manifest is updated.

**Step 3 — list.** `patch-buddy list` reads the manifest and prints every tracked file alongside its patch stack. Each entry shows the patch's enabled/disabled state, ID, name, and status.

**Why a separate init step?** The baseline must be captured before you make changes so the diff is meaningful. If you skip `init` and jump straight to `snap`, the baseline defaults to the git HEAD version of the file (pass `--git`) or a path you specify (`--base <path>`). These options exist for situations where you are patching files that are already modified in your working tree.

The `--name` flag on `snap` is required by design — anonymous patches quickly become impossible to reason about in a stack. Give every patch a purpose-describing name.
