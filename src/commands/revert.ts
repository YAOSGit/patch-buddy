import fs from 'node:fs';
import path from 'node:path';
import { loadManifest, patchesDir } from '../core/Manifest/index.js';
import { applyPatch } from '../utils/diff/index.js';
import { toSlug } from '../utils/slug/index.js';

export function runRevert(projectRoot: string, filterFile?: string): string[] {
	const manifest = loadManifest(projectRoot);
	const reverted: string[] = [];

	for (const [slug, file] of Object.entries(manifest.files)) {
		if (filterFile && toSlug(filterFile) !== slug) continue;

		const absolutePath = path.resolve(projectRoot, file.targetPath);
		if (!fs.existsSync(absolutePath)) continue;

		const patchDir = path.join(patchesDir(projectRoot), slug);
		let content = fs.readFileSync(absolutePath, 'utf-8');

		const enabledPatches = file.patches.filter((p) => p.enabled).reverse();
		let revertedOk = true;

		for (const p of enabledPatches) {
			const patchFiles = fs
				.readdirSync(patchDir)
				.filter((f) => f.startsWith(`${p.id}-`));
			if (patchFiles.length === 0) continue;
			const diff = fs.readFileSync(
				path.join(patchDir, patchFiles[0]!),
				'utf-8',
			);

			const reversed = reverseDiff(diff);
			const result = applyPatch(content, reversed);
			if (result !== null) {
				content = result;
			} else {
				revertedOk = false;
				break;
			}
		}

		if (revertedOk) {
			fs.writeFileSync(absolutePath, content);
			reverted.push(file.targetPath);
		}
	}

	return reverted;
}

function reverseDiff(diff: string): string {
	return diff
		.split('\n')
		.map((line) => {
			if (line.startsWith('---')) return line.replace('--- a/', '--- b/');
			if (line.startsWith('+++')) return line.replace('+++ b/', '+++ a/');
			if (line.startsWith('-') && !line.startsWith('---'))
				return `+${line.slice(1)}`;
			if (line.startsWith('+') && !line.startsWith('+++'))
				return `-${line.slice(1)}`;
			if (line.startsWith('@@')) {
				return line.replace(
					/@@ -(\d+),(\d+) \+(\d+),(\d+) @@/,
					'@@ -$3,$4 +$1,$2 @@',
				);
			}
			return line;
		})
		.join('\n');
}
