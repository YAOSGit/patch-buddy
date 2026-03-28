import { createEsbuildConfig } from '@yaos-git/toolkit/build';
import * as esbuild from 'esbuild';

// Build CLI
await esbuild.build({
	...createEsbuildConfig({ entry: 'src/app/cli.ts' }),
	outfile: 'dist/cli.js',
});

// Build TUI (Ink/React patch dashboard)
await esbuild.build({
	...createEsbuildConfig({ entry: 'src/app/tui.tsx' }),
	outfile: 'dist/tui.js',
});
