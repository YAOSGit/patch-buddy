---
title: Provider Architecture
teleport:
  file: src/app/providers.tsx
  line: 1
---

`src/app/providers.tsx` defines `AppProviders` — a single component that composes the three React context providers the TUI depends on. The nesting order is deliberate:

```
ManifestProvider
  WatcherProvider
    UIStateProvider
      <App />
```

**`ManifestProvider` (outermost)** — owns the authoritative copy of the manifest in React state. It exposes `manifest`, `reload`, `togglePatch`, and `dropPatch` via `ManifestContext`. Mutations (`togglePatch`, `dropPatch`) call the pure core functions, persist to disk with `saveManifest`, and update state — all in a single `setState` callback so the UI never sees a stale intermediate state.

`WatcherProvider` and `UIStateProvider` are nested inside `ManifestProvider` so they can consume the manifest context if needed. More importantly, the ordering means that if `ManifestProvider` unmounts (e.g. on a fatal error), both inner providers also unmount cleanly.

**`WatcherProvider` (middle)** — starts the chokidar-backed rehydration watcher for the same `projectRoot`. When the watcher detects a change and rewrites a file, it calls `manifest.reload()` so the TUI immediately reflects the updated patch status without a manual refresh. This is the bridge between the filesystem event loop and the React render cycle.

**`UIStateProvider` (innermost)** — holds ephemeral UI state: `selectedPatchId`, `expandedPatchId`, `activeOverlay` (`'none' | 'help' | 'snap'`), and `inputActive`. This state has no meaningful existence outside a single TUI session, so it lives in the innermost layer and is never persisted to disk.

Keeping the three concerns — persistent data, filesystem events, and transient UI state — in separate providers means each one can be tested and reasoned about independently. The `ManifestProvider` in particular is fully testable without a running watcher or any keyboard input.
