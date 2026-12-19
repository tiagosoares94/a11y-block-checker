<?php
/**
 * Opens the Accessibility sidebar when the demo loads.
 *
 * Copied to mu-plugins by blueprint.json. It is not part of the released plugin.
 *
 * @package A11yBlockChecker
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'enqueue_block_editor_assets',
	static function () {
		wp_add_inline_script(
			'a11y-block-checker-editor',
			"window.addEventListener( 'load', () => wp.data.dispatch( 'core/interface' ).enableComplementaryArea( 'core', 'a11y-block-checker/a11y-block-checker' ) );"
		);
	},
	20
);
