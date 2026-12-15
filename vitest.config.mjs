import { defineConfig } from 'vitest/config';

export default defineConfig( {
	test: {
		// Link rules parse HTML with DOMParser, as the editor does.
		environment: 'jsdom',
		include: [ 'src/**/__tests__/**/*.test.js' ],
	},
} );
