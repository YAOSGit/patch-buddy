import { createContext, useContext } from 'react';

export type WatcherEvent = {
	timestamp: Date;
	file: string;
	type: 'applied' | 'conflicted' | 'unchanged';
	message: string;
};

export type WatcherContextValue = {
	events: WatcherEvent[];
	isRunning: boolean;
};

export const WatcherContext = createContext<WatcherContextValue | null>(null);

export function useWatcher(): WatcherContextValue {
	const ctx = useContext(WatcherContext);
	if (!ctx) throw new Error('useWatcher must be used within WatcherProvider');
	return ctx;
}
