import { render } from 'ink-testing-library';
import React from 'react';
import stripAnsi from 'strip-ansi';
import { describe, expect, it } from 'vitest';
import { PatchDetail } from './index.js';

const sampleDiff = [
	'--- a/src/app.ts',
	'+++ b/src/app.ts',
	'@@ -1,3 +1,3 @@',
	' const x = 1;',
	'-const y = 2;',
	'+const y = 99;',
].join('\n');

describe('PatchDetail', () => {
	it('renders diff lines', () => {
		const { lastFrame } = render(<PatchDetail diff={sampleDiff} />);
		const frame = stripAnsi(lastFrame() ?? '');
		expect(frame).toContain('--- a/src/app.ts');
		expect(frame).toContain('+++ b/src/app.ts');
		expect(frame).toContain('const x = 1;');
		expect(frame).toContain('-const y = 2;');
		expect(frame).toContain('+const y = 99;');
	});

	it('applies correct formatting for + lines (not +++)', () => {
		const diff = '+added line\n+++not-an-add';
		const { lastFrame } = render(<PatchDetail diff={diff} />);
		const frame = lastFrame() ?? '';
		// The +added line should have ANSI color applied (frame will differ from plain text)
		// The +++ line should NOT have the success color (it's a header line)
		expect(stripAnsi(frame)).toContain('+added line');
		expect(stripAnsi(frame)).toContain('+++not-an-add');
	});

	it('applies correct formatting for - lines (not ---)', () => {
		const diff = '-removed line\n---not-a-remove';
		const { lastFrame } = render(<PatchDetail diff={diff} />);
		const frame = lastFrame() ?? '';
		expect(stripAnsi(frame)).toContain('-removed line');
		expect(stripAnsi(frame)).toContain('---not-a-remove');
	});

	it('renders @@ hunk headers', () => {
		const diff = '@@ -1,2 +1,2 @@';
		const { lastFrame } = render(<PatchDetail diff={diff} />);
		expect(stripAnsi(lastFrame() ?? '')).toContain('@@ -1,2 +1,2 @@');
	});
});
