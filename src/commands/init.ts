import fs from 'node:fs';
import path from 'node:path';
import { ensurePatchesDir } from '../core/Manifest/index.js';
import { toSlug } from '../utils/slug/index.js';

export function runInit(projectRoot: string, filePath: string): void {
	const absolutePath = path.resolve(projectRoot, filePath);
	if (!fs.existsSync(absolutePath)) {
		throw new Error(`File not found: ${filePath}`);
	}

	const slug = toSlug(filePath);
	const patchDir = ensurePatchesDir(projectRoot, slug);
	const baselinePath = path.join(patchDir, '.baseline');
	const content = fs.readFileSync(absolutePath, 'utf-8');
	fs.writeFileSync(baselinePath, content);
}
