import fs from 'node:fs';
import path from 'node:path';
import { TUILayout } from '@yaos-git/toolkit/tui/components';
import { Box, Text, useApp } from 'ink';
import type React from 'react';
import { useCallback, useMemo } from 'react';
import { runInit } from '../commands/init.js';
import { runSnap } from '../commands/snap.js';
import { patchesDir } from '../core/Manifest/index.js';
import { theme } from '../theme.js';
import { COMMANDS, CommandsProvider } from '../tui/commands/index.js';
import type { PatchBuddyDeps } from '../tui/commands/types.js';
import { DiffView } from '../tui/components/DiffView/index.js';
import { PatchList } from '../tui/components/PatchList/index.js';
import {
	InitOverlay,
	SnapOverlay,
} from '../tui/components/SnapOverlay/index.js';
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

	const handleInit = useCallback(
		(filePath: string) => {
			try {
				runInit(process.cwd(), filePath);
				manifest.reload();
			} catch {
				// file not found or already tracked
			}
			ui.setActiveOverlay('none');
			ui.setInputActive(false);
		},
		[manifest, ui],
	);

	const handleSnap = useCallback(
		(filePath: string, patchName: string) => {
			const cwd = process.cwd();
			try {
				runSnap(cwd, filePath, { name: patchName });
				manifest.reload();
			} catch {
				try {
					// Fall back to --git if no baseline exists
					runSnap(cwd, filePath, { name: patchName, git: true });
					manifest.reload();
				} catch {
					// no baseline and no git — nothing to snap
				}
			}
			ui.setActiveOverlay('none');
			ui.setInputActive(false);
		},
		[manifest, ui],
	);

	const handleOverlayCancel = useCallback(() => {
		ui.setActiveOverlay('none');
		ui.setInputActive(false);
	}, [ui]);

	const handleCloseDiff = useCallback(() => {
		ui.setExpandedPatchId(null);
	}, [ui]);

	// Load diff content for expanded patch
	const expandedInfo = useMemo(() => {
		if (!ui.expandedPatchId) return null;
		for (const [slug, file] of Object.entries(manifest.manifest.files)) {
			const patch = file.patches.find((p) => p.id === ui.expandedPatchId);
			if (patch) {
				const dir = path.join(patchesDir(process.cwd()), slug);
				try {
					const files = fs.readdirSync(dir);
					const patchFile = files.find(
						(f) => f.startsWith(`${patch.id}-`) && f.endsWith('.patch'),
					);
					if (patchFile) {
						return {
							diff: fs.readFileSync(path.join(dir, patchFile), 'utf-8'),
							patchName: `${patch.id}-${patch.name}`,
							targetPath: file.targetPath,
						};
					}
				} catch {
					return null;
				}
			}
		}
		return null;
	}, [ui.expandedPatchId, manifest.manifest]);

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

	// Full-screen diff view
	if (expandedInfo) {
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
					<DiffView
						patchName={expandedInfo.patchName}
						targetPath={expandedInfo.targetPath}
						diff={expandedInfo.diff}
						onClose={handleCloseDiff}
					/>
				</TUILayout>
			</CommandsProvider>
		);
	}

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
					{ui.activeOverlay === 'init' ? (
						<InitOverlay
							mode="init"
							onSubmit={handleInit}
							onCancel={handleOverlayCancel}
						/>
					) : ui.activeOverlay === 'snap' ? (
						<SnapOverlay
							mode="snap"
							trackedFiles={Object.entries(manifest.manifest.files).map(
								([slug, file]) => ({
									slug,
									targetPath: file.targetPath,
								}),
							)}
							onSubmit={handleSnap}
							onCancel={handleOverlayCancel}
						/>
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
