import fs from 'node:fs';
import path from 'node:path';
import type { Manifest, PatchEntry } from '../../types/Manifest/index.js';
import { ManifestSchema } from '../../types/Manifest/index.js';

const PATCHES_DIR = '.patches';
const MANIFEST_FILE = 'manifest.json';

export function patchesDir(projectRoot: string): string {
	return path.join(projectRoot, PATCHES_DIR);
}

export function manifestPath(projectRoot: string): string {
	return path.join(projectRoot, PATCHES_DIR, MANIFEST_FILE);
}

export function ensurePatchesDir(projectRoot: string, slug: string): string {
	const dir = path.join(projectRoot, PATCHES_DIR, slug);
	fs.mkdirSync(dir, { recursive: true });
	return dir;
}

export function loadManifest(projectRoot: string): Manifest {
	const filePath = manifestPath(projectRoot);
	if (!fs.existsSync(filePath)) {
		return { files: {} };
	}
	const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
	return ManifestSchema.parse(raw);
}

export function saveManifest(projectRoot: string, manifest: Manifest): void {
	const dir = patchesDir(projectRoot);
	fs.mkdirSync(dir, { recursive: true });
	fs.writeFileSync(
		manifestPath(projectRoot),
		JSON.stringify(manifest, null, '\t'),
	);
}

export type AddPatchInput = {
	id: string;
	name: string;
	originalHash: string;
};

export function addPatch(
	manifest: Manifest,
	slug: string,
	targetPath: string,
	input: AddPatchInput,
): Manifest {
	const existing = manifest.files[slug];
	const entry: PatchEntry = {
		id: input.id,
		name: input.name,
		enabled: true,
		status: 'active',
		originalHash: input.originalHash,
		createdAt: new Date().toISOString(),
	};

	return {
		files: {
			...manifest.files,
			[slug]: {
				targetPath: existing?.targetPath ?? targetPath,
				patches: [...(existing?.patches ?? []), entry],
			},
		},
	};
}

export function dropPatch(
	manifest: Manifest,
	patchId: string,
): Manifest | null {
	for (const [slug, file] of Object.entries(manifest.files)) {
		const idx = file.patches.findIndex((p) => p.id === patchId);
		if (idx !== -1) {
			const patches = file.patches.filter((_, i) => i !== idx);
			const files = { ...manifest.files };
			if (patches.length === 0) {
				delete files[slug];
			} else {
				files[slug] = { ...file, patches };
			}
			return { files };
		}
	}
	return null;
}

export function togglePatch(
	manifest: Manifest,
	patchId: string,
): Manifest | null {
	for (const [slug, file] of Object.entries(manifest.files)) {
		const idx = file.patches.findIndex((p) => p.id === patchId);
		if (idx !== -1) {
			const patch = file.patches[idx];
			if (!patch) return null;
			const newEnabled = !patch.enabled;
			const newStatus = newEnabled ? 'active' : 'disabled';
			const patches = file.patches.map((p, i) =>
				i === idx
					? {
							...p,
							enabled: newEnabled,
							status: newStatus as PatchEntry['status'],
						}
					: p,
			);
			return {
				files: {
					...manifest.files,
					[slug]: { ...file, patches },
				},
			};
		}
	}
	return null;
}

export function findPatchById(
	manifest: Manifest,
	patchId: string,
): { slug: string; patch: PatchEntry } | null {
	for (const [slug, file] of Object.entries(manifest.files)) {
		const patch = file.patches.find((p) => p.id === patchId);
		if (patch) return { slug, patch };
	}
	return null;
}
