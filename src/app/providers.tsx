import type React from 'react';
import { ManifestProvider } from '../tui/providers/ManifestProvider/index.js';
import { UIStateProvider } from '../tui/providers/UIStateProvider/index.js';
import { WatcherProvider } from '../tui/providers/WatcherProvider/index.js';

export type AppProvidersProps = {
	projectRoot: string;
	children: React.ReactNode;
};

export const AppProviders: React.FC<AppProvidersProps> = ({
	projectRoot,
	children,
}) => {
	return (
		<ManifestProvider projectRoot={projectRoot}>
			<WatcherProvider projectRoot={projectRoot}>
				<UIStateProvider>{children}</UIStateProvider>
			</WatcherProvider>
		</ManifestProvider>
	);
};
