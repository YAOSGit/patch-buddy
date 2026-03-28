# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [126.0.0] - 2026-03-28

### Added

- Initial release of patch-buddy
- CLI commands: `init`, `snap`, `list`, `toggle`, `drop`, `apply`, `revert`, `watch`
- File-based patch store in `.patches/` with `manifest.json`
- LIFO patch stack per file with numeric prefix ordering
- Unified diff creation and application (built-in LCS algorithm)
- SHA256 hash-based change detection
- Foreground file watcher using chokidar for automatic rehydration
- Self-trigger prevention to avoid watcher loops
- `--git` flag for snap to use git HEAD as baseline
- `--base <path>` flag for snap to use arbitrary file as baseline
- `--conflict-markers` flag on watch for git-style conflict output
- Interactive TUI dashboard (`patch-buddy-tui`) with embedded watcher
- TUI features: patch list, toggle, drop, expand diff, new snapshot, watcher log
- Keyboard shortcuts: q (quit), h (help), t (toggle), d (drop), n (new snap), Enter (expand)
- React 19 + Ink 6 TUI with provider-based architecture
- Full test suite: 48 unit tests, 10 type tests, 4 E2E tests
