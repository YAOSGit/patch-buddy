import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { runInit } from './init.js';

describe('runInit', () => {
	let tmpDir: string;

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'init-test-'));
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('creates .patches/<slug>/.baseline with file contents', () => {
		const filePath = path.join(tmpDir, 'src', 'config.ts');
		fs.mkdirSync(path.dirname(filePath), { recursive: true });
		fs.writeFileSync(filePath, 'const port = 3000;\n');

		runInit(tmpDir, 'src/config.ts');

		const baseline = path.join(
			tmpDir,
			'.patches',
			'src-config.ts',
			'.baseline',
		);
		expect(fs.existsSync(baseline)).toBe(true);
		expect(fs.readFileSync(baseline, 'utf-8')).toBe('const port = 3000;\n');
	});

	it('throws when file does not exist', () => {
		expect(() => runInit(tmpDir, 'nonexistent.ts')).toThrow();
	});
});
