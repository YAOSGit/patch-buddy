import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { hashContent, hashFile } from './index.js';

describe('hashContent', () => {
	it('returns a consistent SHA256 hex digest', () => {
		const hash = hashContent('hello world');
		expect(hash).toBe(
			'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9',
		);
	});

	it('returns different hashes for different content', () => {
		expect(hashContent('a')).not.toBe(hashContent('b'));
	});

	it('returns same hash for same content', () => {
		expect(hashContent('test')).toBe(hashContent('test'));
	});
});

describe('hashFile', () => {
	let tmpDir: string;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hash-test-'));
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('returns SHA256 of file contents', () => {
		const filePath = path.join(tmpDir, 'test.txt');
		fs.writeFileSync(filePath, 'hello world');
		expect(hashFile(filePath)).toBe(hashContent('hello world'));
	});
});
