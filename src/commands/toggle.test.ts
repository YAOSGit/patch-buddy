import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadManifest } from '../core/Manifest/index.js';
import { runInit } from './init.js';
import { runSnap } from './snap.js';
import { runToggle } from './toggle.js';

describe('runToggle', () => {
	let tmpDir: string;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'toggle-test-'));
		const filePath = path.join(tmpDir, 'config.ts');
		fs.writeFileSync(filePath, 'original\n');
		runInit(tmpDir, 'config.ts');
		fs.writeFileSync(filePath, 'modified\n');
		runSnap(tmpDir, 'config.ts', { name: 'change' });
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('disables an active patch', () => {
		runToggle(tmpDir, '001');
		const manifest = loadManifest(tmpDir);
		const patch = manifest.files['config.ts']?.patches[0];
		expect(patch).toBeDefined();
		expect(patch.enabled).toBe(false);
		expect(patch.status).toBe('disabled');
	});

	it('re-enables a disabled patch', () => {
		runToggle(tmpDir, '001');
		runToggle(tmpDir, '001');
		const manifest = loadManifest(tmpDir);
		expect(manifest.files['config.ts']?.patches[0]?.enabled).toBe(true);
	});

	it('throws for nonexistent patch', () => {
		expect(() => runToggle(tmpDir, '999')).toThrow('not found');
	});
});
