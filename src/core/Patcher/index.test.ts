import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { applyStack, createSnapshot, getNextPatchId } from './index.js';
import { createPatch } from '../../utils/diff/index.js';

describe('getNextPatchId', () => {
	it('returns 001 for empty directory', () => {
		expect(getNextPatchId([])).toBe('001');
	});

	it('returns 003 when 001 and 002 exist', () => {
		expect(getNextPatchId(['001-first.patch', '002-second.patch'])).toBe('003');
	});
});

describe('createSnapshot', () => {
	let tmpDir: string;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'patcher-test-'));
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('creates a patch file from baseline and current content', () => {
		const baseline = 'line1\nline2\nline3\n';
		const current = 'line1\nline2-modified\nline3\n';

		const patchDir = path.join(tmpDir, 'slug');
		fs.mkdirSync(patchDir, { recursive: true });

		const result = createSnapshot({
			patchDir,
			fileName: 'test.ts',
			baseline,
			current,
			patchId: '001',
			patchName: 'fix',
		});

		expect(result).not.toBeNull();
		expect(fs.existsSync(path.join(patchDir, '001-fix.patch'))).toBe(true);
	});

	it('returns null when content is identical', () => {
		const content = 'same\n';
		const patchDir = path.join(tmpDir, 'slug');
		fs.mkdirSync(patchDir, { recursive: true });

		const result = createSnapshot({
			patchDir,
			fileName: 'test.ts',
			baseline: content,
			current: content,
			patchId: '001',
			patchName: 'noop',
		});

		expect(result).toBeNull();
	});
});

describe('applyStack', () => {
	it('applies a stack of patches in order', () => {
		const original = 'aaa\nbbb\nccc\n';
		const step1 = 'aaa\nBBB\nccc\n';
		const step2 = 'aaa\nBBB\nCCC\n';

		const patches = [
			{ enabled: true, diff: createPatch('f.ts', original, step1) },
			{ enabled: true, diff: createPatch('f.ts', step1, step2) },
		];

		const result = applyStack(original, patches);
		expect(result.content).toBe(step2);
		expect(result.failedAt).toBeNull();
	});

	it('skips disabled patches', () => {
		const original = 'aaa\nbbb\n';
		const modified = 'aaa\nBBB\n';

		const diff = createPatch('f.ts', original, modified);

		const result = applyStack(original, [
			{ enabled: false, diff },
		]);
		expect(result.content).toBe(original);
		expect(result.failedAt).toBeNull();
	});

	it('reports the index of a failed patch', () => {
		const original = 'aaa\nbbb\n';
		const badDiff = '--- a/f.ts\n+++ b/f.ts\n@@ -1,2 +1,2 @@\n-xxx\n+yyy\n bbb\n';

		const result = applyStack(original, [
			{ enabled: true, diff: badDiff },
		]);
		expect(result.failedAt).toBe(0);
	});
});
