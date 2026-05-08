import { Box, Text, useInput } from 'ink';
import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { theme } from '../../../theme.js';
import type { Manifest, PatchEntry } from '../../../types/Manifest/index.js';
import { useUIStateContext } from '../../providers/UIStateProvider/index.js';

interface PatchListProps {
	manifest: Manifest;
	selectedPatchId: string | null;
	expandedPatchId: string | null;
}

type PatchItem = {
	slug: string;
	targetPath: string;
	patch: PatchEntry;
};

export function PatchList({ manifest, selectedPatchId }: PatchListProps) {
	const ui = useUIStateContext();

	// Flatten all patches into a navigable list
	const patchItems = useMemo(() => {
		const result: PatchItem[] = [];
		for (const [slug, file] of Object.entries(manifest.files)) {
			for (const patch of file.patches) {
				result.push({ slug, targetPath: file.targetPath, patch });
			}
		}
		return result;
	}, [manifest]);

	const [cursor, setCursor] = useState(0);

	// Auto-select first patch on mount
	useEffect(() => {
		if (patchItems.length > 0 && !selectedPatchId) {
			const first = patchItems[0];
			if (first) {
				ui.setSelectedPatchId(first.patch.id);
				ui.setSelectedFileSlug(first.slug);
			}
		}
	}, [patchItems, selectedPatchId, ui]);

	useInput((input, key) => {
		if (ui.activeOverlay !== 'none' || ui.inputActive || ui.confirmation)
			return;
		if (ui.expandedPatchId) return;
		if (patchItems.length === 0) return;

		if (key.downArrow) {
			setCursor((prev) => {
				const next = Math.min(prev + 1, patchItems.length - 1);
				const item = patchItems[next];
				if (item) {
					ui.setSelectedPatchId(item.patch.id);
					ui.setSelectedFileSlug(item.slug);
				}
				return next;
			});
			return;
		}

		if (key.upArrow) {
			setCursor((prev) => {
				const next = Math.max(prev - 1, 0);
				const item = patchItems[next];
				if (item) {
					ui.setSelectedPatchId(item.patch.id);
					ui.setSelectedFileSlug(item.slug);
				}
				return next;
			});
			return;
		}
	});

	if (patchItems.length === 0) {
		return (
			<Box padding={1}>
				<Text color="gray">
					No patches. Use "patch-buddy init &lt;file&gt;" to start.
				</Text>
			</Box>
		);
	}

	// Group items by file for display
	const fileGroups = new Map<string, PatchItem[]>();
	for (const item of patchItems) {
		const existing = fileGroups.get(item.slug) ?? [];
		existing.push(item);
		fileGroups.set(item.slug, existing);
	}

	return (
		<Box flexDirection="column">
			{Array.from(fileGroups.entries()).map(([slug, items]) => (
				<Box key={slug} flexDirection="column" marginBottom={1}>
					<Text bold color={theme.brand}>
						{items[0]?.targetPath}
					</Text>
					{items.map((item) => {
						const isSelected = item.patch.id === selectedPatchId;
						const statusColor =
							item.patch.status === 'active'
								? theme.success
								: item.patch.status === 'conflicted'
									? theme.error
									: 'gray';
						const indicator = item.patch.enabled ? '\u25cf' : '\u25cb';
						const selector = isSelected ? '\u25b8 ' : '  ';

						return (
							<Text key={`${slug}-${item.patch.id}`}>
								<Text
									color={isSelected ? theme.brand : undefined}
									bold={isSelected}
								>
									{selector}
									{indicator} {item.patch.id}-{item.patch.name}
								</Text>
								<Text color={statusColor}> [{item.patch.status}]</Text>
							</Text>
						);
					})}
				</Box>
			))}
		</Box>
	);
}
