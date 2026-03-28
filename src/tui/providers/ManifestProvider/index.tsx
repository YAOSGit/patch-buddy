import type React from 'react';
import { useCallback, useMemo, useState } from 'react';
import {
	dropPatch as dropPatchFn,
	loadManifest,
	saveManifest,
	togglePatch as togglePatchFn,
} from '../../../core/Manifest/index.js';
import type { Manifest } from '../../../types/Manifest/index.js';
import type { ManifestContextValue } from '../../hooks/useManifest/index.js';
import { ManifestContext } from '../../hooks/useManifest/index.js';

export type ManifestProviderProps = {
	projectRoot: string;
	children: React.ReactNode;
};

export const ManifestProvider: React.FC<ManifestProviderProps> = ({
	projectRoot,
	children,
}) => {
	const [manifest, setManifest] = useState<Manifest>(() =>
		loadManifest(projectRoot),
	);

	const reload = useCallback(() => {
		setManifest(loadManifest(projectRoot));
	}, [projectRoot]);

	const togglePatch = useCallback(
		(patchId: string) => {
			setManifest((prev) => {
				const updated = togglePatchFn(prev, patchId);
				if (updated) {
					saveManifest(projectRoot, updated);
					return updated;
				}
				return prev;
			});
		},
		[projectRoot],
	);

	const dropPatch = useCallback(
		(patchId: string) => {
			setManifest((prev) => {
				const updated = dropPatchFn(prev, patchId);
				if (updated) {
					saveManifest(projectRoot, updated);
					return updated;
				}
				return prev;
			});
		},
		[projectRoot],
	);

	const value: ManifestContextValue = useMemo(
		() => ({ manifest, reload, togglePatch, dropPatch }),
		[manifest, reload, togglePatch, dropPatch],
	);

	return (
		<ManifestContext.Provider value={value}>
			{children}
		</ManifestContext.Provider>
	);
};
