import { Box, Text } from 'ink';
import { theme } from '../../../theme.js';

interface PatchDetailProps {
	diff: string;
}

export function PatchDetail({ diff }: PatchDetailProps) {
	const lines = diff.split('\n');
	return (
		<Box flexDirection="column" paddingX={1}>
			{lines.map((line, idx) => {
				let color: string | undefined;
				if (line.startsWith('+') && !line.startsWith('+++'))
					color = theme.success;
				if (line.startsWith('-') && !line.startsWith('---'))
					color = theme.error;
				if (line.startsWith('@@')) color = theme.info;
				return (
					// biome-ignore lint/suspicious/noArrayIndexKey: diff lines are static and have no natural unique key
					<Text key={idx} color={color}>
						{line}
					</Text>
				);
			})}
		</Box>
	);
}
