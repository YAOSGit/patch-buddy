import { createContext, useContext } from 'react';
import type { Manifest } from '../../../types/Manifest/index.js';

export type ManifestContextValue = {
	manifest: Manifest;
	reload: () => void;
	togglePatch: (patchId: string) => void;
	dropPatch: (patchId: string) => void;
};

export const ManifestContext = createContext<ManifestContextValue | null>(null);

export function useManifest(): ManifestContextValue {
	const ctx = useContext(ManifestContext);
	if (!ctx) throw new Error('useManifest must be used within ManifestProvider');
	return ctx;
}
