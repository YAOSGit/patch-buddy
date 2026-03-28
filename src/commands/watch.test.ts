import { afterEach, describe, expect, it, vi } from 'vitest';
import { runWatch } from './watch.js';

vi.mock('chokidar', () => ({
	watch: vi.fn(() => ({
		on: vi.fn().mockReturnThis(),
		close: vi.fn(),
	})),
}));

vi.mock('../core/Manifest/index.js', () => ({
	loadManifest: vi.fn(() => ({ files: {} })),
	patchesDir: vi.fn(() => '/tmp/.patches'),
	saveManifest: vi.fn(),
}));

afterEach(() => {
	vi.restoreAllMocks();
});

describe('runWatch', () => {
	it('returns a watcher handle with stop', () => {
		const handle = runWatch('/tmp/project');
		expect(handle).toHaveProperty('stop');
	});
});
