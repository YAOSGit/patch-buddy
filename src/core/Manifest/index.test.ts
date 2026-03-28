import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Manifest } from '../../types/Manifest/index.js';
import {
	addPatch,
	dropPatch,
	ensurePatchesDir,
	findPatchById,
	loadManifest,
	saveManifest,
	togglePatch,
} from './index.js';

describe('Manifest', () => {
	let tmpDir: string;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'manifest-test-'));
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('returns empty manifest when no file exists', () => {
		const manifest = loadManifest(tmpDir);
		expect(manifest).toEqual({ files: {} });
	});

	it('saves and loads a manifest round-trip', () => {
		const manifest: Manifest = { files: {} };
		saveManifest(tmpDir, manifest);
		const loaded = loadManifest(tmpDir);
		expect(loaded).toEqual(manifest);
	});

	it('creates .patches directory on ensurePatchesDir', () => {
		ensurePatchesDir(tmpDir, 'src-config-db.ts');
		expect(
			fs.existsSync(path.join(tmpDir, '.patches', 'src-config-db.ts')),
		).toBe(true);
	});

	it('adds a patch to the manifest', () => {
		const manifest: Manifest = { files: {} };
		const updated = addPatch(manifest, 'src-config-db.ts', 'src/config/db.ts', {
			id: '001',
			name: 'fix-port',
			originalHash: 'abc123',
		});
		expect(updated.files['src-config-db.ts']).toBeDefined();
		expect(updated.files['src-config-db.ts']!.patches).toHaveLength(1);
		expect(updated.files['src-config-db.ts']!.patches[0]!.id).toBe('001');
		expect(updated.files['src-config-db.ts']!.patches[0]!.status).toBe(
			'active',
		);
	});

	it('appends patches to existing file entry', () => {
		let manifest: Manifest = { files: {} };
		manifest = addPatch(manifest, 'src-config-db.ts', 'src/config/db.ts', {
			id: '001',
			name: 'first',
			originalHash: 'aaa',
		});
		manifest = addPatch(manifest, 'src-config-db.ts', 'src/config/db.ts', {
			id: '002',
			name: 'second',
			originalHash: 'bbb',
		});
		expect(manifest.files['src-config-db.ts']!.patches).toHaveLength(2);
	});

	it('drops a patch by id', () => {
		let manifest: Manifest = { files: {} };
		manifest = addPatch(manifest, 'slug', 'file.ts', {
			id: '001',
			name: 'one',
			originalHash: 'aaa',
		});
		manifest = addPatch(manifest, 'slug', 'file.ts', {
			id: '002',
			name: 'two',
			originalHash: 'bbb',
		});
		const result = dropPatch(manifest, '001');
		expect(result).not.toBeNull();
		expect(result!.files['slug']!.patches).toHaveLength(1);
		expect(result!.files['slug']!.patches[0]!.id).toBe('002');
	});

	it('returns null when dropping nonexistent id', () => {
		const manifest: Manifest = { files: {} };
		expect(dropPatch(manifest, 'nope')).toBeNull();
	});

	it('toggles a patch between active and disabled', () => {
		let manifest: Manifest = { files: {} };
		manifest = addPatch(manifest, 'slug', 'file.ts', {
			id: '001',
			name: 'one',
			originalHash: 'aaa',
		});
		const toggled = togglePatch(manifest, '001');
		expect(toggled).not.toBeNull();
		expect(toggled!.files['slug']!.patches[0]!.enabled).toBe(false);
		expect(toggled!.files['slug']!.patches[0]!.status).toBe('disabled');
	});

	it('finds a patch by id across all files', () => {
		let manifest: Manifest = { files: {} };
		manifest = addPatch(manifest, 'slug-a', 'a.ts', {
			id: '001',
			name: 'one',
			originalHash: 'aaa',
		});
		manifest = addPatch(manifest, 'slug-b', 'b.ts', {
			id: '002',
			name: 'two',
			originalHash: 'bbb',
		});
		const found = findPatchById(manifest, '002');
		expect(found).not.toBeNull();
		expect(found!.slug).toBe('slug-b');
		expect(found!.patch.name).toBe('two');
	});
});
