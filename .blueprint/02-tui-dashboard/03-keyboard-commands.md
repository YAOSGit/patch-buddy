---
title: Keyboard Commands
teleport:
  file: src/tui/commands/index.ts
  line: 1
  highlight: PROJECT_COMMANDS
---

`src/tui/commands/index.ts` defines the `PROJECT_COMMANDS` array and passes it to `createCommandsProvider` from `@yaos-git/toolkit/tui/commands`. The result is a `CommandsProvider` React component, a `useCommands` hook, and a static `COMMANDS` map — the full command registry for the TUI.

**Why a registry pattern instead of inline `useInput` calls?**

Centralising commands in a declarative array means the footer bar, the help overlay, and the actual key-binding logic all derive from the same source of truth. Adding a new command means adding one entry to `PROJECT_COMMANDS` — the footer, help text, and key handler update automatically.

**Anatomy of a command entry:**

- `id` — unique string identifier used for lookups
- `keys` — array of `{ textKey }` or `{ specialKey }` matchers
- `displayKey` / `displayText` — what appears in the footer bar
- `helpSection` / `helpLabel` — grouping and description in the help overlay
- `footer: 'priority' | 'hidden'` + `footerOrder` — controls footer visibility and ordering
- `isEnabled(deps)` — a predicate evaluated on every render; commands with `isEnabled` returning `false` are not active
- `execute(deps)` — the action to run when the key is pressed
- `needsConfirmation() / confirmMessage` — optional confirmation gate (used by `DROP`)

**The `deps` object (`PatchBuddyDeps`)** is the dependency injection surface. It carries `manifest` (the `ManifestContextValue`), `ui` (the `UIStateContextValue`), and `onQuit`. Commands call `deps.manifest.togglePatch()` or `deps.ui.setActiveOverlay()` without needing direct access to the providers, which keeps the command definitions testable in isolation.

**The `notInputting` guard** (`deps.ui.activeOverlay === 'none' && !deps.ui.inputActive`) is shared across every navigation and action command. When the `SnapOverlay` is open and `inputActive` is `true`, all of these commands are silently disabled — preventing accidental `drop` or `toggle` actions while typing a patch name.
