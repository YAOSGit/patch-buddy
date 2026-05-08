import { createCommandsProvider } from '@yaos-git/toolkit/tui/commands';
import type { PatchBuddyCommand, PatchBuddyDeps } from './types.js';

const inListView = (deps: PatchBuddyDeps) =>
	deps.ui.activeOverlay === 'none' &&
	!deps.ui.inputActive &&
	!deps.ui.expandedPatchId;

const inDiffView = (deps: PatchBuddyDeps) =>
	deps.ui.expandedPatchId !== null && deps.ui.activeOverlay === 'none';

const PROJECT_COMMANDS: PatchBuddyCommand[] = [
	// ── List View ────────────────────────────────────────────
	{
		id: 'QUIT',
		keys: [{ textKey: 'q' }],
		displayKey: 'q',
		displayText: 'quit',
		helpSection: 'General',
		helpLabel: 'Exit patch-buddy',
		footer: 'priority',
		footerOrder: 99,
		isEnabled: inListView,
		execute: (deps) => deps.onQuit(),
	},
	{
		id: 'HELP',
		keys: [{ textKey: 'h' }],
		displayKey: 'h',
		displayText: 'help',
		helpSection: 'General',
		footer: 'priority',
		footerOrder: 98,
		isEnabled: inListView,
		execute: (deps) => deps.ui.setActiveOverlay('help'),
	},
	{
		id: 'NAV_UP',
		keys: [{ specialKey: 'up' }],
		displayKey: '\u2191 / \u2193',
		displayText: 'move',
		helpSection: 'Navigation',
		helpLabel: 'Navigate between patches',
		footer: 'priority',
		footerOrder: 1,
		isEnabled: inListView,
		// Navigation handled by PatchList's useInput
		execute: () => {},
	},
	{
		id: 'NAV_DOWN',
		keys: [{ specialKey: 'down' }],
		displayKey: '\u2193',
		displayText: 'down',
		helpSection: 'Navigation',
		footer: 'hidden',
		isEnabled: inListView,
		execute: () => {},
	},
	{
		id: 'TOGGLE',
		keys: [{ textKey: 't' }],
		displayKey: 't',
		displayText: 'toggle',
		helpSection: 'Actions',
		helpLabel: 'Toggle selected patch on/off',
		footer: 'priority',
		footerOrder: 2,
		isEnabled: (deps) => inListView(deps) && deps.ui.selectedPatchId !== null,
		execute: (deps) => {
			if (deps.ui.selectedPatchId) {
				deps.manifest.togglePatch(deps.ui.selectedPatchId);
			}
		},
	},
	{
		id: 'DROP',
		keys: [{ textKey: 'd' }],
		displayKey: 'd',
		displayText: 'drop',
		helpSection: 'Actions',
		helpLabel: 'Delete selected patch',
		footer: 'priority',
		footerOrder: 3,
		isEnabled: (deps) => inListView(deps) && deps.ui.selectedPatchId !== null,
		execute: (deps) => {
			if (deps.ui.selectedPatchId) {
				deps.manifest.dropPatch(deps.ui.selectedPatchId);
				deps.ui.setSelectedPatchId(null);
			}
		},
		needsConfirmation: () => true,
		confirmMessage: 'Delete this patch? This cannot be undone.',
	},
	{
		id: 'EXPAND',
		keys: [{ specialKey: 'return' }],
		displayKey: 'Enter',
		displayText: 'view diff',
		helpSection: 'Navigation',
		helpLabel: 'Open patch diff viewer',
		footer: 'priority',
		footerOrder: 4,
		isEnabled: (deps) => inListView(deps) && deps.ui.selectedPatchId !== null,
		execute: (deps) => {
			if (deps.ui.selectedPatchId) {
				deps.ui.setExpandedPatchId(deps.ui.selectedPatchId);
			}
		},
	},
	{
		id: 'INIT',
		keys: [{ textKey: 'n' }],
		displayKey: 'n',
		displayText: 'new file',
		helpSection: 'Actions',
		helpLabel: 'Track a new file (save baseline)',
		footer: 'priority',
		footerOrder: 5,
		isEnabled: inListView,
		execute: (deps) => {
			deps.ui.setActiveOverlay('init');
			deps.ui.setInputActive(true);
		},
	},
	{
		id: 'SNAP',
		keys: [{ textKey: 's' }],
		displayKey: 's',
		displayText: 'snap',
		helpSection: 'Actions',
		helpLabel: 'Snapshot changes to a tracked file',
		footer: 'priority',
		footerOrder: 6,
		isEnabled: inListView,
		execute: (deps) => {
			deps.ui.setActiveOverlay('snap');
			deps.ui.setInputActive(true);
		},
	},

	// ── Diff View ────────────────────────────────────────────
	{
		id: 'DIFF_CLOSE',
		keys: [{ specialKey: 'escape' }],
		displayKey: 'Esc',
		displayText: 'close',
		helpSection: 'Diff Viewer',
		helpLabel: 'Close diff viewer',
		footer: 'priority',
		footerOrder: 0,
		isEnabled: inDiffView,
		// Handled by DiffView's useInput
		execute: () => {},
	},
	{
		id: 'DIFF_SCROLL',
		keys: [{ specialKey: 'up' }],
		displayKey: '\u2191\u2193',
		displayText: 'scroll',
		helpSection: 'Diff Viewer',
		helpLabel: 'Scroll diff vertically',
		footer: 'priority',
		footerOrder: 1,
		isEnabled: inDiffView,
		// Handled by DiffView's useInput
		execute: () => {},
	},
	{
		id: 'DIFF_SCROLL_DOWN',
		keys: [{ specialKey: 'down' }],
		displayKey: '\u2193',
		displayText: 'scroll down',
		helpSection: 'Diff Viewer',
		footer: 'hidden',
		isEnabled: inDiffView,
		execute: () => {},
	},
	{
		id: 'DIFF_PAN',
		keys: [{ specialKey: 'left' }],
		displayKey: '\u2190\u2192',
		displayText: 'pan',
		helpSection: 'Diff Viewer',
		helpLabel: 'Pan diff horizontally',
		footer: 'priority',
		footerOrder: 2,
		isEnabled: inDiffView,
		// Handled by DiffView's useInput
		execute: () => {},
	},
	{
		id: 'DIFF_PAN_RIGHT',
		keys: [{ specialKey: 'right' }],
		displayKey: '\u2192',
		displayText: 'pan right',
		helpSection: 'Diff Viewer',
		footer: 'hidden',
		isEnabled: inDiffView,
		execute: () => {},
	},
];

const { CommandsProvider, useCommands, COMMANDS } =
	createCommandsProvider<PatchBuddyDeps>(PROJECT_COMMANDS);

export type { PatchBuddyCommand, PatchBuddyDeps };
export { COMMANDS, CommandsProvider, PROJECT_COMMANDS, useCommands };
