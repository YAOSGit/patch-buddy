import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadManifest } from '../core/Manifest/index.js';
import { runDrop } from './drop.js';
import { runInit } from './init.js';
import { runSnap } from './snap.js';

describe('runDrop', () => {
	let tmpDir: string;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'drop-test-'));
		const filePath = path.join(tmpDir, 'config.ts');
		fs.writeFileSync(filePath, 'original\n');
		runInit(tmpDir, 'config.ts');
		fs.writeFileSync(filePath, 'modified\n');
		runSnap(tmpDir, 'config.ts', { name: 'change' });
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('removes patch from manifest and disk', () => {
		runDrop(tmpDir, '001');
		const manifest = loadManifest(tmpDir);
		expect(manifest.files['config.ts']!.patches).toHaveLength(0);

		const patchDir = path.join(tmpDir, '.patches', 'config.ts');
		const patches = fs.readdirSync(patchDir).filter((f) => f.endsWith('.patch'));
		expect(patches).toHaveLength(0);
	});

	it('throws for nonexistent patch', () => {
		expect(() => runDrop(tmpDir, '999')).toThrow('not found');
	});
});
