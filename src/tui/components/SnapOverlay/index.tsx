import { Box, Text, useInput } from 'ink';
import type React from 'react';
import { useState } from 'react';
import { theme } from '../../../theme.js';

interface SnapOverlayProps {
	onSubmit: (filePath: string, patchName: string) => void;
	onCancel: () => void;
}

export function SnapOverlay({ onSubmit, onCancel }: SnapOverlayProps) {
	const [step, setStep] = useState<'file' | 'name'>('file');
	const [filePath, setFilePath] = useState('');
	const [patchName, setPatchName] = useState('');

	useInput((input, key) => {
		if (key.escape) {
			onCancel();
			return;
		}

		if (key.return) {
			if (step === 'file' && filePath) {
				setStep('name');
			} else if (step === 'name' && patchName) {
				onSubmit(filePath, patchName);
			}
			return;
		}

		if (key.backspace || key.delete) {
			if (step === 'file') {
				setFilePath((s) => s.slice(0, -1));
			} else {
				setPatchName((s) => s.slice(0, -1));
			}
			return;
		}

		if (input && !key.ctrl && !key.meta) {
			if (step === 'file') {
				setFilePath((s) => s + input);
			} else {
				setPatchName((s) => s + input);
			}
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
				New Snapshot
			</Text>
			{step === 'file' ? (
				<Box>
					<Text>File path: </Text>
					<Text color={theme.brand}>
						{filePath}
						<Text color="gray">|</Text>
					</Text>
				</Box>
			) : (
				<Box>
					<Text>Patch name: </Text>
					<Text color={theme.brand}>
						{patchName}
						<Text color="gray">|</Text>
					</Text>
				</Box>
			)}
			<Text color="gray">Press Esc to cancel</Text>
		</Box>
	);
}
