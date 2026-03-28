import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('patch-buddy E2E', () => {
	let tmpDir: string;
	const cliPath = path.resolve(import.meta.dirname, '../dist/cli.js');

	beforeEach(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'patch-buddy-e2e-'));
	});

	afterEach(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	function run(args: string[]): string {
		return execFileSync('node', [cliPath, ...args], {
			cwd: tmpDir,
			encoding: 'utf-8',
			timeout: 10_000,
		});
	}

	it('full cycle: init -> snap -> list -> apply -> revert', () => {
		fs.writeFileSync(path.join(tmpDir, 'config.ts'), 'const port = 3000;\n');

		const initOutput = run(['init', 'config.ts']);
		expect(initOutput).toContain('Baseline saved');

		fs.writeFileSync(path.join(tmpDir, 'config.ts'), 'const port = 4000;\n');
		const snapOutput = run(['snap', 'config.ts', '-n', 'fix-port']);
		expect(snapOutput).toContain('Patch created');

		const listOutput = run(['list']);
		expect(listOutput).toContain('config.ts');
		expect(listOutput).toContain('fix-port');
		expect(listOutput).toContain('active');

		const revertOutput = run(['revert', 'config.ts']);
		expect(revertOutput).toContain('Reverted');
		expect(fs.readFileSync(path.join(tmpDir, 'config.ts'), 'utf-8')).toBe(
			'const port = 3000;\n',
		);

		const applyOutput = run(['apply', 'config.ts']);
		expect(applyOutput).toContain('1 patch(es) applied');
		expect(fs.readFileSync(path.join(tmpDir, 'config.ts'), 'utf-8')).toBe(
			'const port = 4000;\n',
		);
	});

	it('toggle disables and re-enables a patch', () => {
		fs.writeFileSync(path.join(tmpDir, 'file.ts'), 'original\n');
		run(['init', 'file.ts']);
		fs.writeFileSync(path.join(tmpDir, 'file.ts'), 'modified\n');
		run(['snap', 'file.ts', '-n', 'change']);

		run(['toggle', '001']);
		const listOff = run(['list']);
		expect(listOff).toContain('disabled');

		run(['toggle', '001']);
		const listOn = run(['list']);
		expect(listOn).toContain('active');
	});

	it('drop removes a patch', () => {
		fs.writeFileSync(path.join(tmpDir, 'file.ts'), 'original\n');
		run(['init', 'file.ts']);
		fs.writeFileSync(path.join(tmpDir, 'file.ts'), 'modified\n');
		run(['snap', 'file.ts', '-n', 'change']);

		run(['drop', '001']);
		const listOutput = run(['list']);
		expect(listOutput).toContain('No patches');
	});
});
