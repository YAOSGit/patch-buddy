import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { runApply } from './apply.js';
import { runInit } from './init.js';
import { runSnap } from './snap.js';

describe('runApply', () => {
	let tmpDir: string;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'apply-test-'));
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('applies patches to a file', () => {
		const filePath = path.join(tmpDir, 'config.ts');
		fs.writeFileSync(filePath, 'const port = 3000;\n');
		runInit(tmpDir, 'config.ts');
		fs.writeFileSync(filePath, 'const port = 4000;\n');
		runSnap(tmpDir, 'config.ts', { name: 'fix-port' });

		// Reset file to original
		fs.writeFileSync(filePath, 'const port = 3000;\n');

		const results = runApply(tmpDir);
		expect(results).toHaveLength(1);
		expect(results[0]?.applied).toBe(1);

		const content = fs.readFileSync(filePath, 'utf-8');
		expect(content).toBe('const port = 4000;\n');
	});
});
