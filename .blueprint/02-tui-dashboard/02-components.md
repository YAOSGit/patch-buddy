---
title: Components
teleport:
  file: src/tui/components/PatchList/index.tsx
  line: 1
---

The TUI is composed of three primary display components, each with a clearly scoped responsibility.

**`PatchList`** (`src/tui/components/PatchList/index.tsx`) — the main panel. It iterates `manifest.files`, grouping patches under their `targetPath` header. Each patch row renders:

- An enabled/disabled indicator (`●` / `○`, Unicode `\u25cf` / `\u25cb`)
- The patch ID and name (`001-dark-mode`)
- A status badge coloured by `theme.success` (active), `theme.error` (conflicted), or gray (disabled)

The `selectedPatchId` prop drives selection highlighting via Ink's `inverse` text attribute — no separate selection state is needed inside the component. `expandedPatchId` is threaded through for use by the `PatchDetail` sibling component, which renders the raw diff for the selected patch.

**`WatcherLog`** (`src/tui/components/WatcherLog/index.tsx`) — a scrolling log panel that surfaces the real-time output from the embedded watcher. Each entry carries a timestamp, a message, and a severity level that maps to a colour. The log is capped in length so it cannot grow unbounded during a long session.

**`SnapOverlay`** (`src/tui/components/SnapOverlay/index.tsx`) — a modal overlay rendered when `activeOverlay === 'snap'`. It presents a text input for the patch name and a file-path selector, then calls `patch-buddy snap` (or the programmatic equivalent) on confirmation. The overlay sets `inputActive: true` while it is open, which disables all navigation commands via the `notInputting` guard in the command registry — keyboard shortcuts do not interfere with text entry.

These three components consume context directly via the `useManifest` and `useUIState` hooks, keeping props minimal and avoiding prop-drilling through intermediate layout components.
