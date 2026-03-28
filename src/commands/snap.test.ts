import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadManifest } from '../core/Manifest/index.js';
import { runInit } from './init.js';
import { runSnap } from './snap.js';

describe('runSnap', () => {
	let tmpDir: string;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'snap-test-'));
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('creates a patch from baseline and deletes .baseline', () => {
		const filePath = path.join(tmpDir, 'config.ts');
		fs.writeFileSync(filePath, 'const port = 3000;\n');
		runInit(tmpDir, 'config.ts');

		fs.writeFileSync(filePath, 'const port = 4000;\n');
		runSnap(tmpDir, 'config.ts', { name: 'fix-port' });

		const slug = 'config.ts';
		const patchDir = path.join(tmpDir, '.patches', slug);
		const patches = fs
			.readdirSync(patchDir)
			.filter((f) => f.endsWith('.patch'));
		expect(patches).toHaveLength(1);
		expect(patches[0]).toMatch(/^001-fix-port\.patch$/);

		expect(fs.existsSync(path.join(patchDir, '.baseline'))).toBe(false);

		const manifest = loadManifest(tmpDir);
		expect(manifest.files[slug]!.patches).toHaveLength(1);
	});

	it('throws when no baseline and no patches exist', () => {
		const filePath = path.join(tmpDir, 'config.ts');
		fs.writeFileSync(filePath, 'content\n');
		expect(() => runSnap(tmpDir, 'config.ts', { name: 'oops' })).toThrow();
	});
});
