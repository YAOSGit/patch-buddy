import { Box, Text, useInput } from 'ink';
import type React from 'react';
import { useState } from 'react';
import { theme } from '../../../theme.js';

// ── Init Overlay: text input for file path ──────────────────

interface InitOverlayProps {
	mode: 'init';
	onSubmit: (filePath: string) => void;
	onCancel: () => void;
}

export function InitOverlay({ onSubmit, onCancel }: InitOverlayProps) {
	const [filePath, setFilePath] = useState('');

	useInput((input, key) => {
		if (key.escape) {
			onCancel();
			return;
		}
		if (key.return && filePath) {
			onSubmit(filePath);
			return;
		}
		if (key.backspace || key.delete) {
			setFilePath((s) => s.slice(0, -1));
			return;
		}
		if (input && !key.ctrl && !key.meta) {
			setFilePath((s) => s + input);
		}
	});

	return (
		<Box
			flexDirection="column"
			borderStyle="round"
			borderColor={theme.brand}
			padding={1}
		>
			<Text bold color={theme.brand}>
				Track New File
			</Text>
			<Box>
				<Text>File path: </Text>
				<Text color={theme.brand}>
					{filePath}
					<Text color="gray">|</Text>
				</Text>
			</Box>
		</Box>
	);
}

// ── Snap Overlay: file picker + name input ──────────────────

interface SnapOverlayProps {
	mode: 'snap';
	trackedFiles: Array<{ slug: string; targetPath: string }>;
	onSubmit: (filePath: string, patchName: string) => void;
	onCancel: () => void;
}

export function SnapOverlay({
	trackedFiles,
	onSubmit,
	onCancel,
}: SnapOverlayProps) {
	const [step, setStep] = useState<'file' | 'name'>('file');
	const [cursor, setCursor] = useState(0);
	const [selectedFile, setSelectedFile] = useState('');
	const [patchName, setPatchName] = useState('');

	useInput((input, key) => {
		if (key.escape) {
			if (step === 'name') {
				setStep('file');
				setPatchName('');
				return;
			}
			onCancel();
			return;
		}

		if (step === 'file') {
			if (key.downArrow) {
				setCursor((prev) => Math.min(prev + 1, trackedFiles.length - 1));
				return;
			}
			if (key.upArrow) {
				setCursor((prev) => Math.max(prev - 1, 0));
				return;
			}
			if (key.return && trackedFiles.length > 0) {
				const file = trackedFiles[cursor];
				if (file) {
					setSelectedFile(file.targetPath);
					setStep('name');
				}
				return;
			}
		}

		if (step === 'name') {
			if (key.return && patchName) {
				onSubmit(selectedFile, patchName);
				return;
			}
			if (key.backspace || key.delete) {
				setPatchName((s) => s.slice(0, -1));
				return;
			}
			if (input && !key.ctrl && !key.meta) {
				setPatchName((s) => s + input);
			}
		}
	});

	if (trackedFiles.length === 0) {
		return (
			<Box
				flexDirection="column"
				borderStyle="round"
				borderColor={theme.brand}
				padding={1}
			>
				<Text bold color={theme.brand}>
					New Snapshot
				</Text>
				<Text color="gray">
					No tracked files. Press n to track a file first.
				</Text>
			</Box>
		);
	}

	return (
		<Box
			flexDirection="column"
			borderStyle="round"
			borderColor={theme.brand}
			padding={1}
		>
			<Text bold color={theme.brand}>
				New Snapshot
			</Text>
			{step === 'file' ? (
				<Box flexDirection="column">
					{trackedFiles.map((file, i) => {
						const isSelected = i === cursor;
						return (
							<Text
								key={file.slug}
								color={isSelected ? theme.brand : undefined}
								bold={isSelected}
							>
								{isSelected ? '\u25b8 ' : '  '}
								{file.targetPath}
							</Text>
						);
					})}
				</Box>
			) : (
				<Box flexDirection="column">
					<Text>
						File: <Text color={theme.brand}>{selectedFile}</Text>
					</Text>
					<Box>
						<Text>Patch name: </Text>
						<Text color={theme.brand}>
							{patchName}
							<Text color="gray">|</Text>
						</Text>
					</Box>
				</Box>
			)}
		</Box>
	);
}
