import { Box, Text } from 'ink';
import { theme } from '../../../theme.js';
import type { WatcherEvent } from '../../hooks/useWatcher/index.js';

interface WatcherLogProps {
	events: WatcherEvent[];
	isRunning: boolean;
}

export function WatcherLog({ events, isRunning }: WatcherLogProps) {
	return (
		<Box
			flexDirection="column"
			borderStyle="single"
			borderColor="gray"
			paddingX={1}
		>
			<Text bold>
				Watcher{' '}
				{isRunning ? (
					<Text color={theme.success}>{'\u25cf'} running</Text>
				) : (
					<Text color="gray">{'\u25cb'} stopped</Text>
				)}
			</Text>
			{events.length === 0 ? (
				<Text color="gray">Waiting for file changes...</Text>
			) : (
				events.slice(-5).map((event) => {
					const color =
						event.type === 'applied'
							? theme.success
							: event.type === 'conflicted'
								? theme.error
								: 'gray';
					const time = event.timestamp.toLocaleTimeString();
					const eventKey = `${event.timestamp.getTime()}-${event.file}`;
					return (
						<Text key={eventKey} color={color}>
							{`[${time}] ${event.file}: ${event.message}`}
						</Text>
					);
				})
			)}
		</Box>
	);
}
