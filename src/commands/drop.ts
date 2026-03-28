import fs from 'node:fs';
import path from 'node:path';
import {
	dropPatch,
	findPatchById,
	loadManifest,
	patchesDir,
	saveManifest,
} from '../core/Manifest/index.js';

export function runDrop(projectRoot: string, patchId: string): void {
	const manifest = loadManifest(projectRoot);
	const found = findPatchById(manifest, patchId);
	if (!found) {
		throw new Error(`Patch "${patchId}" not found.`);
	}

	const patchDir = path.join(patchesDir(projectRoot), found.slug);
	if (fs.existsSync(patchDir)) {
		const files = fs.readdirSync(patchDir);
		const patchFile = files.find((f) => f.startsWith(`${patchId}-`));
		if (patchFile) {
			fs.unlinkSync(path.join(patchDir, patchFile));
		}
	}

	const updated = dropPatch(manifest, patchId);
	if (updated) {
		saveManifest(projectRoot, updated);
	}
}
