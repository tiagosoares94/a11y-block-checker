const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

module.exports = {
	...defaultConfig,
	entry: {
		...defaultConfig.entry(),
		// Styles for the editor canvas, which is an iframe of its own.
		canvas: './src/canvas.scss',
		settings: './src/settings/index.js',
	},
};
