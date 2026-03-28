import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { runInit } from './init.js';
import { runRevert } from './revert.js';
import { runSnap } from './snap.js';

describe('runRevert', () => {
	let tmpDir: string;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'revert-test-'));
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('reverts a patched file to its original content', () => {
		const filePath = path.join(tmpDir, 'config.ts');
		fs.writeFileSync(filePath, 'const port = 3000;\n');
		runInit(tmpDir, 'config.ts');
		fs.writeFileSync(filePath, 'const port = 4000;\n');
		runSnap(tmpDir, 'config.ts', { name: 'fix-port' });

		const reverted = runRevert(tmpDir, 'config.ts');
		expect(reverted).toContain('config.ts');

		const content = fs.readFileSync(filePath, 'utf-8');
		expect(content).toBe('const port = 3000;\n');
	});
});
