import fs from 'node:fs';
import path from 'node:path';
import chalk from 'chalk';
import { hashContent } from '../core/Hash/index.js';
import {
	loadManifest,
	patchesDir,
	saveManifest,
} from '../core/Manifest/index.js';
import type { PatchStackEntry } from '../core/Patcher/index.js';
import { applyStack } from '../core/Patcher/index.js';
import type { WatcherHandle } from '../core/Watcher/index.js';
import { createPatchWatcher } from '../core/Watcher/index.js';

export type WatchOptions = {
	conflictMarkers?: boolean;
};

export function runWatch(
	projectRoot: string,
	options: WatchOptions = {},
): WatcherHandle {
	const manifest = loadManifest(projectRoot);
	const targetPaths: string[] = [];
	const expectedWrites = new Map<string, { hash: string; writtenAt: number }>();

	for (const file of Object.values(manifest.files)) {
		const abs = path.resolve(projectRoot, file.targetPath);
		targetPaths.push(abs);
	}

	if (targetPaths.length === 0) {
		console.log(chalk.yellow('No patches found. Nothing to watch.'));
		return { stop: () => {} };
	}

	console.log(
		chalk.green(`Watching ${targetPaths.length} file(s) for changes...`),
	);

	const handle = createPatchWatcher(targetPaths, (changedPath: string) => {
		const currentManifest = loadManifest(projectRoot);

		const entry = Object.entries(currentManifest.files).find(([, file]) => {
			const abs = path.resolve(projectRoot, file.targetPath);
			return abs === changedPath;
		});

		if (!entry) return;
		const [slug, file] = entry;

		const content = fs.readFileSync(changedPath, 'utf-8');
		const contentHash = hashContent(content);

		const expected = expectedWrites.get(changedPath);
		if (
			expected &&
			(expected.hash === contentHash || Date.now() - expected.writtenAt < 500)
		) {
			expectedWrites.delete(changedPath);
			return;
		}

		console.log(chalk.cyan(`Change detected: ${file.targetPath}`));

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
			console.log(
				chalk.red(
					`  Conflict: patch ${failedPatch.id}-${failedPatch.name} failed to apply`,
				),
			);

			// Immutably update the manifest instead of mutating the Zod-parsed object
			const updatedFiles = { ...currentManifest.files };
			updatedFiles[slug] = {
				...file,
				patches: file.patches.map((p, i) =>
					i === result.failedAt ? { ...p, status: 'conflicted' as const } : p,
				),
			};
			const updatedManifest = { ...currentManifest, files: updatedFiles };

			if (options.conflictMarkers) {
				const markerContent = `<<<<<<< CURRENT\n${content}=======\n${result.content}\n>>>>>>> PATCHED\n`;
				fs.writeFileSync(changedPath, markerContent);
				expectedWrites.set(changedPath, {
					hash: hashContent(markerContent),
					writtenAt: Date.now(),
				});
			}

			saveManifest(projectRoot, updatedManifest);
		} else if (result.content !== content) {
			fs.writeFileSync(changedPath, result.content);
			expectedWrites.set(changedPath, {
				hash: hashContent(result.content),
				writtenAt: Date.now(),
			});
			console.log(
				chalk.green(
					`  Rehydrated: ${file.patches.filter((p) => p.enabled).length} patch(es) applied`,
				),
			);
			saveManifest(projectRoot, currentManifest);
		} else {
			console.log(chalk.gray('  No changes after patch application'));
		}
	});

	const onSigint = () => {
		handle.stop();
		process.off('SIGINT', onSigint);
		console.log(chalk.yellow('\nWatcher stopped.'));
		process.exit(0);
	};
	process.on('SIGINT', onSigint);

	return handle;
}
