import type { BaseDeps, Command } from '@yaos-git/toolkit/types';
import type { UseUIStateReturn } from '../hooks/useUIState/index.js';
import type { ManifestContextValue } from '../hooks/useManifest/index.js';

export type PatchBuddyDeps = BaseDeps & {
	ui: UseUIStateReturn;
	manifest: ManifestContextValue;
};

export type PatchBuddyCommand = Command<PatchBuddyDeps>;
