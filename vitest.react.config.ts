import { reactConfig } from '@yaos-git/toolkit/build';
import { mergeConfig } from 'vitest/config';

export default mergeConfig(reactConfig(), {
	test: { passWithNoTests: true },
});
