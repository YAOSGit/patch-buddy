import fs from 'node:fs';
import path from 'node:path';
import { applyPatch, createPatch } from '../../utils/diff/index.js';

export function getNextPatchId(existingFiles: string[]): string {
	let max = 0;
	for (const file of existingFiles) {
		const match = file.match(/^(\d+)-/);
		if (match) {
			const num = Number.parseInt(match[1] ?? '0', 10);
			if (num > max) max = num;
		}
	}
	return String(max + 1).padStart(3, '0');
}

export type SnapshotInput = {
	patchDir: string;
	fileName: string;
	baseline: string;
	current: string;
	patchId: string;
	patchName: string;
};

export function createSnapshot(input: SnapshotInput): string | null {
	const diff = createPatch(input.fileName, input.baseline, input.current);
	if (!diff) return null;

	const patchFileName = `${input.patchId}-${input.patchName}.patch`;
	const patchPath = path.join(input.patchDir, patchFileName);
	fs.writeFileSync(patchPath, diff);
	return patchPath;
}

export type PatchStackEntry = {
	enabled: boolean;
	diff: string;
};

export type ApplyResult = {
	content: string;
	failedAt: number | null;
};

export function applyStack(
	baseContent: string,
	patches: PatchStackEntry[],
): ApplyResult {
	let content = baseContent;

	for (let i = 0; i < patches.length; i++) {
		const patch = patches[i];
		if (!patch) continue;
		if (!patch.enabled || !patch.diff) continue;

		const result = applyPatch(content, patch.diff);
		if (result === null) {
			return { content, failedAt: i };
		}
		content = result;
	}

	return { content, failedAt: null };
}
