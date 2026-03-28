import type React from 'react';
import { AppContent } from './app.js';
import { AppProviders } from './providers.js';

export type AppProps = {
	projectRoot: string;
};

export const App: React.FC<AppProps> = ({ projectRoot }) => {
	return (
		<AppProviders projectRoot={projectRoot}>
			<AppContent />
		</AppProviders>
	);
};
