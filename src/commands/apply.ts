import fs from 'node:fs';
import path from 'node:path';
import {
	loadManifest,
	patchesDir,
	saveManifest,
} from '../core/Manifest/index.js';
import type { PatchStackEntry } from '../core/Patcher/index.js';
import { applyStack } from '../core/Patcher/index.js';
import { toSlug } from '../utils/slug/index.js';

export type ApplyResultEntry = {
	targetPath: string;
	applied: number;
	conflicted: string[];
};

export function runApply(
	projectRoot: string,
	filterFile?: string,
): ApplyResultEntry[] {
	const manifest = loadManifest(projectRoot);
	const results: ApplyResultEntry[] = [];
	const updatedFiles: typeof manifest.files = { ...manifest.files };

	for (const [slug, file] of Object.entries(manifest.files)) {
		if (filterFile && toSlug(filterFile) !== slug) continue;

		const absolutePath = path.resolve(projectRoot, file.targetPath);
		if (!fs.existsSync(absolutePath)) continue;

		const content = fs.readFileSync(absolutePath, 'utf-8');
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
		const conflicted: string[] = [];

		if (result.failedAt !== null) {
			for (let i = result.failedAt; i < file.patches.length; i++) {
				const patch = file.patches[i];
				if (!patch) continue;
				if (patch.enabled) {
					conflicted.push(patch.id);
				}
			}
		}

		if (result.content !== content) {
			fs.writeFileSync(absolutePath, result.content);
		}

		// Immutably update patch statuses to avoid mutating Zod-parsed objects
		if (conflicted.length > 0) {
			const conflictedSet = new Set(conflicted);
			updatedFiles[slug] = {
				...file,
				patches: file.patches.map((p) =>
					conflictedSet.has(p.id) ? { ...p, status: 'conflicted' as const } : p,
				),
			};
		} else {
			updatedFiles[slug] = file;
		}

		results.push({
			targetPath: file.targetPath,
			applied: file.patches.filter((p) => p.enabled && p.status === 'active')
				.length,
			conflicted,
		});
	}

	const updatedManifest = { ...manifest, files: updatedFiles };
	saveManifest(projectRoot, updatedManifest);
	return results;
}
