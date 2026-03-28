import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { hashContent } from '../core/Hash/index.js';
import {
	addPatch,
	ensurePatchesDir,
	loadManifest,
	saveManifest,
} from '../core/Manifest/index.js';
import { createSnapshot, getNextPatchId } from '../core/Patcher/index.js';
import { toSlug } from '../utils/slug/index.js';

export type SnapOptions = {
	name: string;
	git?: boolean;
	base?: string;
};

export function runSnap(
	projectRoot: string,
	filePath: string,
	options: SnapOptions,
): void {
	const absolutePath = path.resolve(projectRoot, filePath);
	if (!fs.existsSync(absolutePath)) {
		throw new Error(`File not found: ${filePath}`);
	}

	const slug = toSlug(filePath);
	const patchDir = ensurePatchesDir(projectRoot, slug);
	const current = fs.readFileSync(absolutePath, 'utf-8');
	let baseline: string;

	if (options.git) {
		baseline = execSync(`git show HEAD:${filePath}`, {
			cwd: projectRoot,
			encoding: 'utf-8',
		});
	} else if (options.base) {
		const basePath = path.resolve(projectRoot, options.base);
		baseline = fs.readFileSync(basePath, 'utf-8');
	} else {
		const baselinePath = path.join(patchDir, '.baseline');
		if (fs.existsSync(baselinePath)) {
			baseline = fs.readFileSync(baselinePath, 'utf-8');
		} else {
			const manifest = loadManifest(projectRoot);
			const fileEntry = manifest.files[slug];
			if (!fileEntry || fileEntry.patches.length === 0) {
				throw new Error(
					`No baseline found for ${filePath}. Run "patch-buddy init ${filePath}" first.`,
				);
			}
			throw new Error(
				`Cannot determine baseline for subsequent snap on ${filePath}. ` +
					'Use --git or --base <path> to provide a reference.',
			);
		}
	}

	const existingFiles = fs
		.readdirSync(patchDir)
		.filter((f) => f.endsWith('.patch'));
	const patchId = getNextPatchId(existingFiles);

	const patchPath = createSnapshot({
		patchDir,
		fileName: filePath,
		baseline,
		current,
		patchId,
		patchName: options.name,
	});

	if (!patchPath) {
		throw new Error('No changes detected — nothing to snap.');
	}

	const baselinePath = path.join(patchDir, '.baseline');
	if (fs.existsSync(baselinePath)) {
		fs.unlinkSync(baselinePath);
	}

	let manifest = loadManifest(projectRoot);
	manifest = addPatch(manifest, slug, filePath, {
		id: patchId,
		name: options.name,
		originalHash: hashContent(baseline),
	});
	saveManifest(projectRoot, manifest);
}
