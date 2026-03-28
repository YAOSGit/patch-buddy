import { watch } from 'chokidar';

export type WatcherHandle = {
	stop: () => void;
};

export type FileChangeHandler = (filePath: string) => void;

export function createPatchWatcher(
	targetPaths: string[],
	onChange: FileChangeHandler,
): WatcherHandle {
	const watcher = watch(targetPaths, {
		ignoreInitial: true,
		awaitWriteFinish: { stabilityThreshold: 200 },
	});

	watcher.on('change', (filePath: string) => {
		onChange(filePath);
	});

	return {
		stop: () => {
			watcher.close();
		},
	};
}
