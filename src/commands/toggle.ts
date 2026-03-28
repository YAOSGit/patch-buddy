import {
	loadManifest,
	saveManifest,
	togglePatch,
} from '../core/Manifest/index.js';

export function runToggle(projectRoot: string, patchId: string): void {
	const manifest = loadManifest(projectRoot);
	const updated = togglePatch(manifest, patchId);
	if (!updated) {
		throw new Error(`Patch "${patchId}" not found.`);
	}
	saveManifest(projectRoot, updated);
}
