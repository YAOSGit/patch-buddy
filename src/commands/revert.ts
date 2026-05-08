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
				.sort()
				.filter((f) => f.startsWith(`${p.id}-`));
			const firstPatch = patchFiles[0];
			if (!firstPatch) continue;
			const diff = fs.readFileSync(path.join(patchDir, firstPatch), 'utf-8');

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
	const lines = diff.split('\n');
	const resultLines: string[] = [];
	let cumulativeOffset = 0;

	for (const line of lines) {
		if (line.startsWith('---')) {
			resultLines.push(line.replace('--- a/', '--- b/'));
		} else if (line.startsWith('+++')) {
			resultLines.push(line.replace('+++ b/', '+++ a/'));
		} else if (line.startsWith('@@')) {
			const match = /@@ -(\d+),(\d+) \+(\d+),(\d+) @@/.exec(line);
			if (match) {
				const [, m1, m2, m3, m4] = match;
				const oldStart = parseInt(m1 ?? '0', 10);
				const oldCount = parseInt(m2 ?? '0', 10);
				const newStart = parseInt(m3 ?? '0', 10);
				const newCount = parseInt(m4 ?? '0', 10);

				// In the reversed diff, the "old" file is the forward patch's "new" file.
				// newStart is correct for the reversed old side.
				// The reversed new side needs to account for accumulated offsets from prior hunks.
				const reversedOldStart = newStart;
				const reversedOldCount = newCount;
				const reversedNewStart = oldStart + cumulativeOffset;
				const reversedNewCount = oldCount;

				// Update cumulative offset: each hunk's reversal shifts subsequent positions
				// by the difference in line counts (newCount - oldCount) of the original hunk
				cumulativeOffset += newCount - oldCount;

				resultLines.push(
					`@@ -${reversedOldStart},${reversedOldCount} +${reversedNewStart},${reversedNewCount} @@`,
				);
			} else {
				resultLines.push(line);
			}
		} else if (line.startsWith('-') && !line.startsWith('---')) {
			resultLines.push(`+${line.slice(1)}`);
		} else if (line.startsWith('+') && !line.startsWith('+++')) {
			resultLines.push(`-${line.slice(1)}`);
		} else {
			resultLines.push(line);
		}
	}

	return resultLines.join('\n');
}
