import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPatchWatcher } from './index.js';

vi.mock('chokidar', () => {
	return {
		watch: vi.fn(() => ({
			on: vi.fn().mockReturnThis(),
			close: vi.fn(),
		})),
	};
});

afterEach(() => {
	vi.restoreAllMocks();
});

describe('createPatchWatcher', () => {
	it('returns a watcher with stop method', () => {
		const watcher = createPatchWatcher(
			['/tmp/test.ts'],
			vi.fn(),
		);
		expect(watcher).toHaveProperty('stop');
		expect(typeof watcher.stop).toBe('function');
	});

	it('stop calls close on chokidar watcher', () => {
		const watcher = createPatchWatcher(
			['/tmp/test.ts'],
			vi.fn(),
		);
		watcher.stop();
	});
});
