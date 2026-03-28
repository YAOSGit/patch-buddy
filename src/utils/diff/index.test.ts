import { describe, expect, it } from 'vitest';
import { applyPatch, createPatch } from './index.js';

describe('createPatch', () => {
	it('creates a unified diff between two strings', () => {
		const original = 'line1\nline2\nline3\n';
		const modified = 'line1\nline2-modified\nline3\n';
		const patch = createPatch('test.txt', original, modified);
		expect(patch).toContain('---');
		expect(patch).toContain('+++');
		expect(patch).toContain('-line2');
		expect(patch).toContain('+line2-modified');
	});

	it('returns empty string when content is identical', () => {
		const content = 'same\n';
		const patch = createPatch('test.txt', content, content);
		expect(patch).toBe('');
	});
});

describe('applyPatch', () => {
	it('applies a unified diff to produce the modified content', () => {
		const original = 'line1\nline2\nline3\n';
		const modified = 'line1\nline2-modified\nline3\n';
		const patch = createPatch('test.txt', original, modified);
		const result = applyPatch(original, patch);
		expect(result).toBe(modified);
	});

	it('returns null when patch cannot be applied', () => {
		const original = 'line1\nline2\nline3\n';
		const modified = 'line1\nline2-modified\nline3\n';
		const patch = createPatch('test.txt', original, modified);
		const result = applyPatch('completely-different-content\n', patch);
		expect(result).toBeNull();
	});

	it('applies multiple hunks', () => {
		const original = 'a\nb\nc\nd\ne\nf\ng\nh\ni\nj\n';
		const modified = 'a\nB\nc\nd\ne\nf\ng\nH\ni\nj\n';
		const patch = createPatch('test.txt', original, modified);
		const result = applyPatch(original, patch);
		expect(result).toBe(modified);
	});
});
