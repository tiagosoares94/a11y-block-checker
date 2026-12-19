const defaultConfig = require( '@wordpress/scripts/config/eslint.config.cjs' );

module.exports = [
	...defaultConfig,
	{ ignores: [ 'artifacts/**' ] },
	{
		settings: {
			// Provided by WordPress at runtime, so they are not installed.
			'import/core-modules': [
				'@wordpress/a11y',
				'@wordpress/block-editor',
				'@wordpress/components',
				'@wordpress/compose',
				'@wordpress/core-data',
				'@wordpress/data',
				'@wordpress/editor',
				'@wordpress/element',
				'@wordpress/notices',
				'@wordpress/plugins',
			],
		},
	},
];
