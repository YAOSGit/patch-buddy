import { Box, Text } from 'ink';
import type React from 'react';
import { theme } from '../../../theme.js';
import type { Manifest } from '../../../types/Manifest/index.js';

interface PatchListProps {
	manifest: Manifest;
	selectedPatchId: string | null;
	expandedPatchId: string | null;
}

export function PatchList({
	manifest,
	selectedPatchId,
	expandedPatchId,
}: PatchListProps) {
	const fileEntries = Object.entries(manifest.files);

	if (fileEntries.length === 0) {
		return (
			<Box padding={1}>
				<Text color="gray">
					No patches. Use "patch-buddy init &lt;file&gt;" to start.
				</Text>
			</Box>
		);
	}

	return (
		<Box flexDirection="column">
			{fileEntries.map(([slug, file]) => (
				<Box key={slug} flexDirection="column" marginBottom={1}>
					<Text bold color={theme.brand}>
						{file.targetPath}
					</Text>
					{file.patches.map((patch) => {
						const isSelected = patch.id === selectedPatchId;
						const statusColor =
							patch.status === 'active'
								? theme.success
								: patch.status === 'conflicted'
									? theme.error
									: 'gray';
						const indicator = patch.enabled ? '\u25cf' : '\u25cb';

						return (
							<Box key={patch.id}>
								<Text
									color={isSelected ? theme.brand : undefined}
									bold={isSelected}
									inverse={isSelected}
								>
									{`  ${indicator} ${patch.id}-${patch.name}`}
								</Text>
								<Text color={statusColor}>{` [${patch.status}]`}</Text>
							</Box>
						);
					})}
				</Box>
			))}
		</Box>
	);
}
