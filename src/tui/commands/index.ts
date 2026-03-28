import { createCommandsProvider } from '@yaos-git/toolkit/tui/commands';
import type { PatchBuddyCommand, PatchBuddyDeps } from './types.js';

const notInputting = (deps: PatchBuddyDeps) =>
	deps.ui.activeOverlay === 'none' && !deps.ui.inputActive;

const PROJECT_COMMANDS: PatchBuddyCommand[] = [
	{
		id: 'QUIT',
		keys: [{ textKey: 'q' }],
		displayKey: 'q',
		displayText: 'quit',
		helpSection: 'General',
		helpLabel: 'Exit patch-buddy',
		footer: 'priority',
		footerOrder: 99,
		isEnabled: notInputting,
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
		isEnabled: notInputting,
		execute: (deps) => deps.ui.setActiveOverlay('help'),
	},
	{
		id: 'NAV_UP',
		keys: [{ specialKey: 'up' }],
		displayKey: '\u2191 / \u2193',
		displayText: 'move',
		helpSection: 'Navigation',
		footer: 'priority',
		footerOrder: 1,
		isEnabled: notInputting,
		execute: () => {},
	},
	{
		id: 'NAV_DOWN',
		keys: [{ specialKey: 'down' }],
		displayKey: '\u2193',
		displayText: 'down',
		helpSection: 'Navigation',
		footer: 'hidden',
		isEnabled: notInputting,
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
		isEnabled: (deps) => notInputting(deps) && deps.ui.selectedPatchId !== null,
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
		isEnabled: (deps) => notInputting(deps) && deps.ui.selectedPatchId !== null,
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
		displayText: 'expand',
		helpSection: 'Navigation',
		helpLabel: 'Expand/collapse patch diff',
		footer: 'priority',
		footerOrder: 4,
		isEnabled: (deps) => notInputting(deps) && deps.ui.selectedPatchId !== null,
		execute: (deps) => {
			if (deps.ui.selectedPatchId) {
				deps.ui.setExpandedPatchId(deps.ui.selectedPatchId);
			}
		},
	},
	{
		id: 'SNAP',
		keys: [{ textKey: 'n' }],
		displayKey: 'n',
		displayText: 'new snap',
		helpSection: 'Actions',
		helpLabel: 'Create a new patch snapshot',
		footer: 'priority',
		footerOrder: 5,
		isEnabled: notInputting,
		execute: (deps) => {
			deps.ui.setActiveOverlay('snap');
			deps.ui.setInputActive(true);
		},
	},
];

const { CommandsProvider, useCommands, COMMANDS } =
	createCommandsProvider<PatchBuddyDeps>(PROJECT_COMMANDS);

export type { PatchBuddyCommand, PatchBuddyDeps };
export { COMMANDS, CommandsProvider, PROJECT_COMMANDS, useCommands };
