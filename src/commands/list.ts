import { loadManifest } from '../core/Manifest/index.js';
import type { FileEntry } from '../types/Manifest/index.js';
import { toSlug } from '../utils/slug/index.js';

export type ListEntry = FileEntry & { slug: string };

export function runList(projectRoot: string, filterFile?: string): ListEntry[] {
	const manifest = loadManifest(projectRoot);
	const entries: ListEntry[] = [];

	for (const [slug, file] of Object.entries(manifest.files)) {
		if (filterFile) {
			const filterSlug = toSlug(filterFile);
			if (slug !== filterSlug) continue;
		}
		entries.push({ slug, ...file });
	}

	return entries;
}
