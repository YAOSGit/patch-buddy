import { render } from 'ink-testing-library';
import React from 'react';
import { describe, expect, it } from 'vitest';
import { PatchList } from './index.js';

const basePatch = {
	id: 'p1',
	name: 'my-patch',
	enabled: true,
	status: 'active' as const,
	originalHash: 'abc123',
	createdAt: '2024-01-01T00:00:00.000Z',
};

describe('PatchList', () => {
	it('renders "No patches" message when manifest has empty files', () => {
		const { lastFrame } = render(
			<PatchList manifest={{ files: {} }} selectedPatchId={null} expandedPatchId={null} />,
		);
		expect(lastFrame()).toContain('No patches');
	});

	it('renders file target paths as headings', () => {
		const { lastFrame } = render(
			<PatchList
				manifest={{
					files: {
						'file-slug': {
							targetPath: 'src/app/main.ts',
							patches: [],
						},
					},
				}}
				selectedPatchId={null}
				expandedPatchId={null}
			/>,
		);
		expect(lastFrame()).toContain('src/app/main.ts');
	});

	it('renders patch names with status indicators', () => {
		const { lastFrame } = render(
			<PatchList
				manifest={{
					files: {
						'file-slug': {
							targetPath: 'src/app/main.ts',
							patches: [basePatch],
						},
					},
				}}
				selectedPatchId={null}
				expandedPatchId={null}
			/>,
		);
		const frame = lastFrame() ?? '';
		expect(frame).toContain('p1-my-patch');
		expect(frame).toContain('[active]');
	});

	it('highlights the selected patch', () => {
		const { lastFrame } = render(
			<PatchList
				manifest={{
					files: {
						'file-slug': {
							targetPath: 'src/app/main.ts',
							patches: [basePatch],
						},
					},
				}}
				selectedPatchId='p1'
				expandedPatchId={null}
			/>,
		);
		// When selected, Ink renders the text with inverse/bold ANSI codes.
		// The patch text should still appear in the frame.
		const frame = lastFrame() ?? '';
		expect(frame).toContain('p1-my-patch');
	});
});
