import type {
	OverlayState,
	PendingConfirmation,
} from '@yaos-git/toolkit/types';
import { useCallback, useMemo, useState } from 'react';

export type PatchBuddyOverlay = 'help' | 'snap';

type UIState = {
	overlay: PatchBuddyOverlay | 'none';
	confirmation: PendingConfirmation | null;
	inputActive: boolean;
	selectedFileSlug: string | null;
	selectedPatchId: string | null;
	expandedPatchId: string | null;
};

export type UseUIStateReturn = OverlayState & {
	cycleFocus: () => void;
	inputActive: boolean;
	setInputActive: (active: boolean) => void;
	selectedFileSlug: string | null;
	setSelectedFileSlug: (slug: string | null) => void;
	selectedPatchId: string | null;
	setSelectedPatchId: (id: string | null) => void;
	expandedPatchId: string | null;
	setExpandedPatchId: (id: string | null) => void;
};

export function useUIState(): UseUIStateReturn {
	const [state, setState] = useState<UIState>({
		overlay: 'none',
		confirmation: null,
		inputActive: false,
		selectedFileSlug: null,
		selectedPatchId: null,
		expandedPatchId: null,
	});

	const setActiveOverlay = useCallback((overlay: string) => {
		setState((s) => ({ ...s, overlay: overlay as PatchBuddyOverlay | 'none' }));
	}, []);

	const requestConfirmation = useCallback(
		(message: string, onConfirm: () => void) => {
			setState((s) => ({ ...s, confirmation: { message, onConfirm } }));
		},
		[],
	);

	const clearConfirmation = useCallback(() => {
		setState((s) => ({ ...s, confirmation: null }));
	}, []);

	const cycleFocus = useCallback(() => {}, []);

	const setInputActive = useCallback((active: boolean) => {
		setState((s) => ({ ...s, inputActive: active }));
	}, []);

	const setSelectedFileSlug = useCallback((slug: string | null) => {
		setState((s) => ({ ...s, selectedFileSlug: slug }));
	}, []);

	const setSelectedPatchId = useCallback((id: string | null) => {
		setState((s) => ({ ...s, selectedPatchId: id }));
	}, []);

	const setExpandedPatchId = useCallback((id: string | null) => {
		setState((s) => ({
			...s,
			expandedPatchId: id === s.expandedPatchId ? null : id,
		}));
	}, []);

	return useMemo(
		() => ({
			activeOverlay: state.overlay,
			setActiveOverlay,
			confirmation: state.confirmation,
			requestConfirmation,
			clearConfirmation,
			cycleFocus,
			inputActive: state.inputActive,
			setInputActive,
			selectedFileSlug: state.selectedFileSlug,
			setSelectedFileSlug,
			selectedPatchId: state.selectedPatchId,
			setSelectedPatchId,
			expandedPatchId: state.expandedPatchId,
			setExpandedPatchId,
		}),
		[
			state,
			setActiveOverlay,
			requestConfirmation,
			clearConfirmation,
			cycleFocus,
			setInputActive,
			setSelectedFileSlug,
			setSelectedPatchId,
			setExpandedPatchId,
		],
	);
}
