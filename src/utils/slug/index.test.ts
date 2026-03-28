import { describe, expect, it } from 'vitest';
import { toSlug } from './index.js';

describe('toSlug', () => {
	it('converts a simple path to a slug', () => {
		expect(toSlug('src/config/db.ts')).toBe('src-config-db.ts');
	});

	it('handles nested paths', () => {
		expect(toSlug('node_modules/@scope/pkg/lib/index.js')).toBe(
			'node_modules-@scope-pkg-lib-index.js',
		);
	});

	it('handles single file name', () => {
		expect(toSlug('package.json')).toBe('package.json');
	});

	it('normalizes backslashes to forward slashes', () => {
		expect(toSlug('src\\config\\db.ts')).toBe('src-config-db.ts');
	});

	it('strips leading slashes', () => {
		expect(toSlug('/src/config/db.ts')).toBe('src-config-db.ts');
	});

	it('strips leading dot-slash', () => {
		expect(toSlug('./src/config/db.ts')).toBe('src-config-db.ts');
	});
});
