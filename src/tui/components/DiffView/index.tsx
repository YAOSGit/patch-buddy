import { Box, Text, useInput, useStdout } from 'ink';
import { useMemo, useState } from 'react';
import { theme } from '../../../theme.js';

interface DiffViewProps {
	patchName: string;
	targetPath: string;
	diff: string;
	onClose: () => void;
}

const H_SCROLL_STEP = 8;
const TAB_SIZE = 4;

function expandTabs(line: string): string {
	return line.replace(/\t/g, ' '.repeat(TAB_SIZE));
}

export function DiffView({
	patchName,
	targetPath,
	diff,
	onClose,
}: DiffViewProps) {
	const { stdout } = useStdout();
	const termWidth = stdout?.columns ?? 80;
	const termHeight = stdout?.rows ?? 24;
	// Account for border (2) + padding (2) + header area (3) + footer (3) + title (1) + gap (1)
	const viewportHeight = Math.max(termHeight - 11, 5);
	const viewportWidth = termWidth - 6;

	const lines = useMemo(() => diff.split('\n').map(expandTabs), [diff]);
	const [scrollY, setScrollY] = useState(0);
	const [scrollX, setScrollX] = useState(0);
	const maxScrollY = Math.max(0, lines.length - viewportHeight);
	const maxLineWidth = lines.reduce(
		(max, line) => Math.max(max, line.length),
		0,
	);
	const maxScrollX = Math.max(0, maxLineWidth - viewportWidth);

	useInput((input, key) => {
		if (key.escape || key.return || input === 'q') {
			onClose();
			return;
		}
		if (key.downArrow) {
			setScrollY((prev) => Math.min(prev + 1, maxScrollY));
			return;
		}
		if (key.upArrow) {
			setScrollY((prev) => Math.max(prev - 1, 0));
			return;
		}
		if (key.rightArrow) {
			setScrollX((prev) => Math.min(prev + H_SCROLL_STEP, maxScrollX));
			return;
		}
		if (key.leftArrow) {
			setScrollX((prev) => Math.max(prev - H_SCROLL_STEP, 0));
			return;
		}
	});

	const visibleLines = lines.slice(scrollY, scrollY + viewportHeight);
	const vIndicator =
		lines.length > viewportHeight
			? `${scrollY + 1}-${Math.min(scrollY + viewportHeight, lines.length)}/${lines.length}`
			: `${lines.length} lines`;
	const hIndicator = scrollX > 0 ? ` col ${scrollX + 1}` : '';

	return (
		<Box flexDirection="column" flexGrow={1}>
			<Box justifyContent="space-between">
				<Text bold color={theme.brand} wrap="truncate">
					{targetPath} / {patchName}
				</Text>
				<Text color="gray">
					{vIndicator}
					{hIndicator}
				</Text>
			</Box>
			<Box flexDirection="column" flexGrow={1} marginTop={1}>
				{visibleLines.map((line, offset) => {
					const lineNumber = scrollY + offset;
					let color: string | undefined;
					if (line.startsWith('+') && !line.startsWith('+++'))
						color = theme.success;
					if (line.startsWith('-') && !line.startsWith('---'))
						color = theme.error;
					if (line.startsWith('@@')) color = theme.info;
					if (line.startsWith('---') || line.startsWith('+++')) color = 'gray';

					// Manual horizontal scroll + truncate to viewport width
					const sliced = line.slice(scrollX, scrollX + viewportWidth);

					return (
						<Text key={`line-${lineNumber}`} color={color} wrap="truncate">
							{sliced || ' '}
						</Text>
					);
				})}
			</Box>
		</Box>
	);
}
