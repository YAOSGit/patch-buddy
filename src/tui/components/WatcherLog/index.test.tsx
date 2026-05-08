import { render } from 'ink-testing-library';
import React from 'react';
import stripAnsi from 'strip-ansi';
import { describe, expect, it } from 'vitest';
import { WatcherLog } from './index.js';

describe('WatcherLog', () => {
	it('shows "running" when isRunning is true', () => {
		const { lastFrame } = render(<WatcherLog events={[]} isRunning={true} />);
		expect(stripAnsi(lastFrame() ?? '')).toContain('running');
	});

	it('shows "stopped" when isRunning is false', () => {
		const { lastFrame } = render(<WatcherLog events={[]} isRunning={false} />);
		expect(stripAnsi(lastFrame() ?? '')).toContain('stopped');
	});

	it('shows "Waiting for file changes..." when no events', () => {
		const { lastFrame } = render(<WatcherLog events={[]} isRunning={false} />);
		expect(stripAnsi(lastFrame() ?? '')).toContain(
			'Waiting for file changes...',
		);
	});

	it('renders recent events', () => {
		const now = new Date('2024-06-15T12:00:00Z');
		const events = [
			{
				timestamp: now,
				file: 'src/app.ts',
				type: 'applied' as const,
				message: 'patch applied successfully',
			},
			{
				timestamp: now,
				file: 'src/other.ts',
				type: 'conflicted' as const,
				message: 'conflict detected',
			},
		];
		const { lastFrame } = render(
			<WatcherLog events={events} isRunning={true} />,
		);
		const frame = stripAnsi(lastFrame() ?? '');
		expect(frame).toContain('src/app.ts');
		expect(frame).toContain('patch applied successfully');
		expect(frame).toContain('src/other.ts');
		expect(frame).toContain('conflict detected');
	});

	it('shows only the last 5 events', () => {
		const now = new Date('2024-06-15T12:00:00Z');
		const events = Array.from({ length: 7 }, (_, i) => ({
			timestamp: now,
			file: `file-${i}.ts`,
			type: 'applied' as const,
			message: `message-${i}`,
		}));
		const { lastFrame } = render(
			<WatcherLog events={events} isRunning={true} />,
		);
		const frame = stripAnsi(lastFrame() ?? '');
		// Events 0 and 1 should be sliced off (only last 5 shown)
		expect(frame).not.toContain('file-0.ts');
		expect(frame).not.toContain('file-1.ts');
		expect(frame).toContain('file-2.ts');
		expect(frame).toContain('file-6.ts');
	});
});
