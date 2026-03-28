import { TUILayout } from '@yaos-git/toolkit/tui/components';
import { Box, Text, useApp } from 'ink';
import type React from 'react';
import { useCallback, useMemo } from 'react';
import { runInit } from '../commands/init.js';
import { runSnap } from '../commands/snap.js';
import { theme } from '../theme.js';
import { COMMANDS, CommandsProvider } from '../tui/commands/index.js';
import type { PatchBuddyDeps } from '../tui/commands/types.js';
import { PatchList } from '../tui/components/PatchList/index.js';
import { SnapOverlay } from '../tui/components/SnapOverlay/index.js';
import { WatcherLog } from '../tui/components/WatcherLog/index.js';
import { useManifest } from '../tui/hooks/useManifest/index.js';
import { useWatcher } from '../tui/hooks/useWatcher/index.js';
import { useUIStateContext } from '../tui/providers/UIStateProvider/index.js';

const HELP_SECTION_COLORS: Record<string, string> = {
	Navigation: theme.info,
	Actions: theme.success,
	General: 'white',
};

export const AppContent: React.FC = () => {
	const { exit } = useApp();
	const ui = useUIStateContext();
	const manifest = useManifest();
	const watcher = useWatcher();

	const onQuit = useCallback(() => exit(), [exit]);

	const handleSnap = useCallback(
		(filePath: string, patchName: string) => {
			try {
				runInit(process.cwd(), filePath);
			} catch {
				// baseline may already exist or file may already be tracked
			}
			try {
				runSnap(process.cwd(), filePath, { name: patchName });
				manifest.reload();
			} catch {
				// snap may fail if no changes detected
			}
			ui.setActiveOverlay('none');
			ui.setInputActive(false);
		},
		[manifest, ui],
	);

	const handleSnapCancel = useCallback(() => {
		ui.setActiveOverlay('none');
		ui.setInputActive(false);
	}, [ui]);

	const deps: PatchBuddyDeps = useMemo(
		() => ({ ui, manifest, onQuit }),
		[ui, manifest, onQuit],
	);

	const header = (
		<Box
			width="100%"
			borderStyle="round"
			borderColor="gray"
			paddingX={1}
			justifyContent="space-between"
		>
			<Text bold color={theme.brand}>
				patch-buddy
			</Text>
			<Text color="gray">
				{Object.keys(manifest.manifest.files).length} file(s) tracked
			</Text>
		</Box>
	);

	return (
		<CommandsProvider deps={deps}>
			<TUILayout
				brand="patch-buddy"
				theme={theme}
				commands={COMMANDS}
				deps={deps}
				helpTitle="patch-buddy — Keyboard Shortcuts"
				helpSectionColors={HELP_SECTION_COLORS}
				header={header}
			>
				<Box flexDirection="column" flexGrow={1}>
					{ui.activeOverlay === 'snap' ? (
						<SnapOverlay onSubmit={handleSnap} onCancel={handleSnapCancel} />
					) : (
						<Box flexGrow={1}>
							<PatchList
								manifest={manifest.manifest}
								selectedPatchId={ui.selectedPatchId}
								expandedPatchId={ui.expandedPatchId}
							/>
						</Box>
					)}
					<WatcherLog events={watcher.events} isRunning={watcher.isRunning} />
				</Box>
			</TUILayout>
		</CommandsProvider>
	);
};
