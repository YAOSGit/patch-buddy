interface Hunk {
	oldStart: number;
	oldCount: number;
	newStart: number;
	newCount: number;
	lines: string[];
}

function computeLCS(oldLines: string[], newLines: string[]): boolean[][] {
	const m = oldLines.length;
	const n = newLines.length;
	const dp: number[][] = Array.from({ length: m + 1 }, () =>
		new Array(n + 1).fill(0),
	);

	for (let i = 1; i <= m; i++) {
		for (let j = 1; j <= n; j++) {
			if (oldLines[i - 1] === newLines[j - 1]) {
				dp[i][j] = dp[i - 1][j - 1] + 1;
			} else {
				dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
			}
		}
	}

	// Backtrack to find matching positions
	const matched: boolean[][] = [Array(m).fill(false), Array(n).fill(false)];

	let i = m;
	let j = n;
	while (i > 0 && j > 0) {
		if (
			oldLines[i - 1] === newLines[j - 1] &&
			dp[i][j] === dp[i - 1][j - 1] + 1
		) {
			matched[0][i - 1] = true;
			matched[1][j - 1] = true;
			i--;
			j--;
		} else if (dp[i - 1][j] > dp[i][j - 1]) {
			i--;
		} else {
			j--;
		}
	}

	return matched;
}

interface ChangeRecord {
	type: ' ' | '+' | '-';
	oldIdx: number;
	newIdx: number;
	content: string;
}

function computeHunks(oldLines: string[], newLines: string[]): Hunk[] {
	const matched = computeLCS(oldLines, newLines);
	const oldMatched = matched[0];
	const newMatched = matched[1];

	// Build change records by aligning old and new lines
	const changes: ChangeRecord[] = [];
	let oi = 0;
	let ni = 0;

	while (oi < oldLines.length || ni < newLines.length) {
		if (
			oi < oldLines.length &&
			ni < newLines.length &&
			oldMatched[oi] &&
			newMatched[ni]
		) {
			// Both matched — context line
			changes.push({
				type: ' ',
				oldIdx: oi,
				newIdx: ni,
				content: oldLines[oi],
			});
			oi++;
			ni++;
		} else {
			// Flush unmatched old lines as deletions
			while (oi < oldLines.length && !oldMatched[oi]) {
				changes.push({
					type: '-',
					oldIdx: oi,
					newIdx: -1,
					content: oldLines[oi],
				});
				oi++;
			}
			// Flush unmatched new lines as additions
			while (ni < newLines.length && !newMatched[ni]) {
				changes.push({
					type: '+',
					oldIdx: -1,
					newIdx: ni,
					content: newLines[ni],
				});
				ni++;
			}
		}
	}

	// Group changes into hunks with 3 lines of context
	const CONTEXT = 3;
	const hunks: Hunk[] = [];

	// Find indices of non-context changes
	const changePosns: number[] = [];
	for (let idx = 0; idx < changes.length; idx++) {
		if (changes[idx].type !== ' ') {
			changePosns.push(idx);
		}
	}

	if (changePosns.length === 0) return [];

	// Group change positions into ranges that share context windows
	const ranges: Array<{ start: number; end: number }> = [];
	let rangeStart = Math.max(0, changePosns[0] - CONTEXT);
	let rangeEnd = Math.min(changes.length - 1, changePosns[0] + CONTEXT);

	for (let k = 1; k < changePosns.length; k++) {
		const pos = changePosns[k];
		const extendedEnd = Math.min(changes.length - 1, pos + CONTEXT);
		const newStart = Math.max(0, pos - CONTEXT);

		if (newStart <= rangeEnd + 1) {
			// Overlapping or adjacent — extend current range
			rangeEnd = extendedEnd;
		} else {
			ranges.push({ start: rangeStart, end: rangeEnd });
			rangeStart = newStart;
			rangeEnd = extendedEnd;
		}
	}
	ranges.push({ start: rangeStart, end: rangeEnd });

	// Build each hunk
	for (const range of ranges) {
		const hunkLines: string[] = [];
		let oldStart = -1;
		let oldCount = 0;
		let newStart = -1;
		let newCount = 0;

		for (let idx = range.start; idx <= range.end; idx++) {
			const c = changes[idx];
			hunkLines.push(`${c.type}${c.content}`);

			if (c.type === ' ' || c.type === '-') {
				if (oldStart === -1) oldStart = c.oldIdx;
				oldCount++;
			}
			if (c.type === ' ' || c.type === '+') {
				if (newStart === -1) newStart = c.newIdx;
				newCount++;
			}
		}

		// Fallback — should not occur for valid diffs
		if (oldStart === -1) oldStart = 0;
		if (newStart === -1) newStart = 0;

		hunks.push({ oldStart, oldCount, newStart, newCount, lines: hunkLines });
	}

	return hunks;
}

function parseHunks(patch: string): Hunk[] {
	const hunks: Hunk[] = [];
	const patchLines = patch.split('\n');
	let i = 0;

	// Skip file headers (--- and +++ lines)
	while (i < patchLines.length && !patchLines[i].startsWith('@@')) {
		i++;
	}

	while (i < patchLines.length) {
		const line = patchLines[i];
		if (!line.startsWith('@@')) {
			i++;
			continue;
		}

		// Parse @@ -oldStart,oldCount +newStart,newCount @@
		const match = /^@@ -(\d+),(\d+) \+(\d+),(\d+) @@/.exec(line);
		if (!match) {
			i++;
			continue;
		}

		const oldStart = parseInt(match[1], 10) - 1; // convert to 0-based
		const oldCount = parseInt(match[2], 10);
		const newStart = parseInt(match[3], 10) - 1; // convert to 0-based
		const newCount = parseInt(match[4], 10);

		i++;
		const hunkLines: string[] = [];

		while (i < patchLines.length && !patchLines[i].startsWith('@@')) {
			const l = patchLines[i];
			if (l.startsWith(' ') || l.startsWith('+') || l.startsWith('-')) {
				hunkLines.push(l);
			}
			i++;
		}

		hunks.push({ oldStart, oldCount, newStart, newCount, lines: hunkLines });
	}

	return hunks;
}

export function createPatch(
	fileName: string,
	original: string,
	modified: string,
): string {
	if (original === modified) return '';

	const oldLines = original.split('\n');
	const newLines = modified.split('\n');
	const hunks = computeHunks(oldLines, newLines);

	if (hunks.length === 0) return '';

	const lines: string[] = [`--- a/${fileName}`, `+++ b/${fileName}`];

	for (const hunk of hunks) {
		lines.push(
			`@@ -${hunk.oldStart + 1},${hunk.oldCount} +${hunk.newStart + 1},${hunk.newCount} @@`,
		);
		for (const line of hunk.lines) {
			lines.push(line);
		}
	}

	return `${lines.join('\n')}\n`;
}

export function applyPatch(content: string, patch: string): string | null {
	if (!patch) return content;

	const hunks = parseHunks(patch);
	const lines = content.split('\n');
	let offset = 0;

	for (const hunk of hunks) {
		const start = hunk.oldStart + offset;

		// Verify context matches
		const oldLines = hunk.lines
			.filter((l) => l.startsWith(' ') || l.startsWith('-'))
			.map((l) => l.slice(1));

		for (let i = 0; i < oldLines.length; i++) {
			if (start + i >= lines.length || lines[start + i] !== oldLines[i]) {
				return null;
			}
		}

		// Apply: remove old lines, insert new lines
		const newLines = hunk.lines
			.filter((l) => l.startsWith(' ') || l.startsWith('+'))
			.map((l) => l.slice(1));

		lines.splice(start, oldLines.length, ...newLines);
		offset += newLines.length - oldLines.length;
	}

	return lines.join('\n');
}
