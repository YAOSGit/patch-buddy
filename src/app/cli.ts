#!/usr/bin/env node
import {
	createCLI,
	fatalError,
	formatError,
	getExitCode,
	runIfMain,
} from '@yaos-git/toolkit/cli';
import chalk from 'chalk';
import { runApply } from '../commands/apply.js';
import { runDrop } from '../commands/drop.js';
import { runInit } from '../commands/init.js';
import { runList } from '../commands/list.js';
import { runRevert } from '../commands/revert.js';
import { runSnap } from '../commands/snap.js';
import { runToggle } from '../commands/toggle.js';
import { runWatch } from '../commands/watch.js';

declare const __CLI_VERSION__: string;
declare const __BUILD_HASH__: string;
declare const __TOOLKIT_VERSION__: string;

export async function runCLI(
	args: string[] = process.argv.slice(2),
): Promise<void> {
	const { program } = createCLI({
		name: 'patch-buddy',
		description:
			'Universal volatile state manager — persistent, toggleable patch layers for any file',
		version: __CLI_VERSION__,
		buildHash: __BUILD_HASH__,
		toolkitVersion: __TOOLKIT_VERSION__,
	});

	program
		.command('init')
		.description('Save current file content as baseline')
		.argument('<file>', 'Path to file (relative to project root)')
		.action((file: string) => {
			runInit(process.cwd(), file);
			console.log(chalk.green(`Baseline saved for ${file}`));
		});

	program
		.command('snap')
		.description('Create a patch from current changes')
		.argument('<file>', 'Path to file (relative to project root)')
		.requiredOption('-n, --name <name>', 'Patch name')
		.option('--git', 'Use git HEAD as baseline')
		.option('--base <path>', 'Use a specific file as baseline')
		.action(
			(file: string, opts: { name: string; git?: boolean; base?: string }) => {
				runSnap(process.cwd(), file, opts);
				console.log(chalk.green(`Patch created for ${file}`));
			},
		);

	program
		.command('list')
		.description('Show all patches')
		.argument('[file]', 'Filter by target file')
		.action((file?: string) => {
			const entries = runList(process.cwd(), file);
			if (entries.length === 0) {
				console.log(chalk.gray('No patches found.'));
				return;
			}
			for (const entry of entries) {
				console.log(chalk.bold(entry.targetPath));
				for (const p of entry.patches) {
					const status =
						p.status === 'active'
							? chalk.green('active')
							: p.status === 'conflicted'
								? chalk.red('conflicted')
								: chalk.gray('disabled');
					const indicator = p.enabled
						? chalk.green('\u25cf')
						: chalk.gray('\u25cb');
					console.log(`  ${indicator} ${p.id}-${p.name} [${status}]`);
				}
			}
		});

	program
		.command('toggle')
		.description('Toggle a patch between enabled/disabled')
		.argument('<id>', 'Patch ID (e.g., 001)')
		.action((id: string) => {
			runToggle(process.cwd(), id);
			console.log(chalk.green(`Patch ${id} toggled.`));
		});

	program
		.command('drop')
		.description('Delete a patch')
		.argument('<id>', 'Patch ID (e.g., 001)')
		.action((id: string) => {
			runDrop(process.cwd(), id);
			console.log(chalk.green(`Patch ${id} dropped.`));
		});

	program
		.command('apply')
		.description('Apply all enabled patches once')
		.argument('[file]', 'Filter by target file')
		.action((file?: string) => {
			const results = runApply(process.cwd(), file);
			for (const r of results) {
				if (r.conflicted.length > 0) {
					console.log(
						chalk.red(`${r.targetPath}: ${r.conflicted.length} conflict(s)`),
					);
				} else {
					console.log(
						chalk.green(`${r.targetPath}: ${r.applied} patch(es) applied`),
					);
				}
			}
		});

	program
		.command('revert')
		.description('Restore file(s) to unpatched state')
		.argument('[file]', 'Specific file to revert')
		.action((file?: string) => {
			const reverted = runRevert(process.cwd(), file);
			if (reverted.length === 0) {
				console.log(chalk.yellow('Nothing to revert.'));
			} else {
				for (const f of reverted) {
					console.log(chalk.green(`Reverted: ${f}`));
				}
			}
		});

	program
		.command('watch')
		.description('Start foreground rehydration watcher')
		.option(
			'--conflict-markers',
			'Write git-style conflict markers on failed patches',
		)
		.action((opts: { conflictMarkers?: boolean }) => {
			runWatch(process.cwd(), opts);
		});

	try {
		await program.parseAsync(args, { from: 'user' });
	} catch (err: unknown) {
		if (err instanceof Error && 'exitCode' in err) {
			process.exitCode = getExitCode(err);
		} else {
			fatalError(formatError(err));
		}
	}
}

runIfMain(import.meta.url, () => {
	runCLI();
});
