import { assertType, describe, it } from 'vitest';
import type { FileEntry, Manifest, PatchEntry } from './index.js';

describe('PatchEntry type', () => {
	it('accepts a valid patch entry', () => {
		assertType<PatchEntry>({
			id: '001',
			name: 'fix-port',
			enabled: true,
			status: 'active',
			originalHash: 'abc123def456',
			createdAt: '2026-01-01T00:00:00.000Z',
		});
	});

	it('accepts a conflicted patch', () => {
		assertType<PatchEntry>({
			id: '002',
			name: 'add-logging',
			enabled: false,
			status: 'conflicted',
			originalHash: 'def789',
			createdAt: '2026-03-28T12:00:00.000Z',
		});
	});
});

describe('FileEntry type', () => {
	it('accepts a valid file entry', () => {
		assertType<FileEntry>({
			targetPath: 'src/config/db.ts',
			patches: [],
		});
	});
});

describe('Manifest type', () => {
	it('accepts a valid manifest', () => {
		assertType<Manifest>({
			files: {
				'src-config-db.ts': {
					targetPath: 'src/config/db.ts',
					patches: [
						{
							id: '001',
							name: 'fix-port',
							enabled: true,
							status: 'active',
							originalHash: 'abc123',
							createdAt: '2026-01-01T00:00:00.000Z',
						},
					],
				},
			},
		});
	});

	it('accepts an empty manifest', () => {
		assertType<Manifest>({ files: {} });
	});
});
