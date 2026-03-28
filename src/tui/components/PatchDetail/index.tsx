import { Box, Text } from 'ink';
import type React from 'react';
import { theme } from '../../../theme.js';

interface PatchDetailProps {
	diff: string;
}

export function PatchDetail({ diff }: PatchDetailProps) {
	const lines = diff.split('\n');
	return (
		<Box flexDirection="column" paddingX={1}>
			{lines.map((line, i) => {
				let color: string | undefined;
				if (line.startsWith('+') && !line.startsWith('+++'))
					color = theme.success;
				if (line.startsWith('-') && !line.startsWith('---'))
					color = theme.error;
				if (line.startsWith('@@')) color = theme.info;
				return (
					<Text key={i} color={color}>
						{line}
					</Text>
				);
			})}
		</Box>
	);
}
