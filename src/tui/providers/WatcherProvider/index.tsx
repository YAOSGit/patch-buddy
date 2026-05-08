import fs from 'node:fs';
import path from 'node:path';
import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { hashContent } from '../../../core/Hash/index.js';
import {
	loadManifest,
	patchesDir,
	saveManifest,
} from '../../../core/Manifest/index.js';
import type { PatchStackEntry } from '../../../core/Patcher/index.js';
import { applyStack } from '../../../core/Patcher/index.js';
import type { WatcherHandle } from '../../../core/Watcher/index.js';
import { createPatchWatcher } from '../../../core/Watcher/index.js';
import { useManifest } from '../../hooks/useManifest/index.js';
import type {
	WatcherContextValue,
	WatcherEvent,
} from '../../hooks/useWatcher/index.js';
import { WatcherContext } from '../../hooks/useWatcher/index.js';

export type WatcherProviderProps = {
	projectRoot: string;
	children: React.ReactNode;
};

export const WatcherProvider: React.FC<WatcherProviderProps> = ({
	projectRoot,
	children,
}) => {
	const [events, setEvents] = useState<WatcherEvent[]>([]);
	const [isRunning, setIsRunning] = useState(false);
	const watcherRef = useRef<WatcherHandle | null>(null);
	const expectedWrites = useRef(
		new Map<string, { hash: string; writtenAt: number }>(),
	);
	const { reload: reloadManifest } = useManifest();

	const addEvent = useCallback((event: WatcherEvent) => {
		setEvents((prev) => [...prev.slice(-99), event]);
	}, []);

	useEffect(() => {
		const manifest = loadManifest(projectRoot);
		const targetPaths: string[] = [];

		for (const file of Object.values(manifest.files)) {
			targetPaths.push(path.resolve(projectRoot, file.targetPath));
		}

		if (targetPaths.length === 0) return;

		const handle = createPatchWatcher(targetPaths, (changedPath: string) => {
			const currentManifest = loadManifest(projectRoot);
			const entry = Object.entries(currentManifest.files).find(
				([, file]) =>
					path.resolve(projectRoot, file.targetPath) === changedPath,
			);

			if (!entry) return;
			const [slug, file] = entry;

			const content = fs.readFileSync(changedPath, 'utf-8');
			const contentHash = hashContent(content);

			const expected = expectedWrites.current.get(changedPath);
			if (
				expected &&
				(expected.hash === contentHash || Date.now() - expected.writtenAt < 500)
			) {
				expectedWrites.current.delete(changedPath);
				return;
			}

			const patchDir = path.join(patchesDir(projectRoot), slug);
			const stack: PatchStackEntry[] = file.patches.map((p) => {
				const patchFiles = fs
					.readdirSync(patchDir)
					.sort()
					.filter((f) => f.startsWith(`${p.id}-`));
				const firstPatch = patchFiles[0];
				const diff = firstPatch
					? fs.readFileSync(path.join(patchDir, firstPatch), 'utf-8')
					: '';
				return { enabled: p.enabled, diff };
			});

			const result = applyStack(content, stack);

			if (result.failedAt !== null) {
				const failedPatch = file.patches[result.failedAt];
				if (!failedPatch) return;

				// Immutably update the manifest instead of mutating the Zod-parsed object
				const updatedFiles = { ...currentManifest.files };
				updatedFiles[slug] = {
					...file,
					patches: file.patches.map((p, i) =>
						i === result.failedAt ? { ...p, status: 'conflicted' as const } : p,
					),
				};
				const updatedManifest = { ...currentManifest, files: updatedFiles };
				saveManifest(projectRoot, updatedManifest);
				reloadManifest();

				addEvent({
					timestamp: new Date(),
					file: file.targetPath,
					type: 'conflicted',
					message: `Patch ${failedPatch.id}-${failedPatch.name} failed`,
				});
			} else if (result.content !== content) {
				fs.writeFileSync(changedPath, result.content);
				expectedWrites.current.set(changedPath, {
					hash: hashContent(result.content),
					writtenAt: Date.now(),
				});
				saveManifest(projectRoot, currentManifest);
				reloadManifest();

				addEvent({
					timestamp: new Date(),
					file: file.targetPath,
					type: 'applied',
					message: `${file.patches.filter((p) => p.enabled).length} patch(es) rehydrated`,
				});
			} else {
				addEvent({
					timestamp: new Date(),
					file: file.targetPath,
					type: 'unchanged',
					message: 'No changes after patch application',
				});
			}
		});

		watcherRef.current = handle;
		setIsRunning(true);

		return () => {
			handle.stop();
			setIsRunning(false);
		};
	}, [projectRoot, addEvent, reloadManifest]);

	const value: WatcherContextValue = useMemo(
		() => ({ events, isRunning }),
		[events, isRunning],
	);

	return (
		<WatcherContext.Provider value={value}>{children}</WatcherContext.Provider>
	);
};
