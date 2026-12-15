const path = require( 'path' );
const { defineConfig } = require( '@playwright/test' );

process.env.WP_BASE_URL ??= 'http://localhost:8888';

const baseConfig = require( '@wordpress/scripts/config/playwright.config.js' );

module.exports = defineConfig( {
	...baseConfig,
	testDir: path.join( __dirname, 'tests/e2e' ),
	webServer: {
		...baseConfig.webServer,
		command: 'npm run env start',
	},
} );
