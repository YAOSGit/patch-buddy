import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { runInit } from './init.js';
import { runList } from './list.js';
import { runSnap } from './snap.js';

describe('runList', () => {
	let tmpDir: string;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'list-test-'));
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('returns empty array when no patches exist', () => {
		const result = runList(tmpDir);
		expect(result).toEqual([]);
	});

	it('returns all patches grouped by file', () => {
		const filePath = path.join(tmpDir, 'config.ts');
		fs.writeFileSync(filePath, 'original\n');
		runInit(tmpDir, 'config.ts');
		fs.writeFileSync(filePath, 'modified\n');
		runSnap(tmpDir, 'config.ts', { name: 'change' });

		const result = runList(tmpDir);
		expect(result).toHaveLength(1);
		expect(result[0]?.targetPath).toBe('config.ts');
		expect(result[0]?.patches).toHaveLength(1);
	});

	it('filters by file when specified', () => {
		const fileA = path.join(tmpDir, 'a.ts');
		const fileB = path.join(tmpDir, 'b.ts');
		fs.writeFileSync(fileA, 'a\n');
		fs.writeFileSync(fileB, 'b\n');
		runInit(tmpDir, 'a.ts');
		runInit(tmpDir, 'b.ts');
		fs.writeFileSync(fileA, 'A\n');
		fs.writeFileSync(fileB, 'B\n');
		runSnap(tmpDir, 'a.ts', { name: 'change-a' });
		runSnap(tmpDir, 'b.ts', { name: 'change-b' });

		const result = runList(tmpDir, 'a.ts');
		expect(result).toHaveLength(1);
		expect(result[0]?.targetPath).toBe('a.ts');
	});
});
