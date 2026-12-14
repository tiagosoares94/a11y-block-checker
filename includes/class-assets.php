<?php
/**
 * Block editor assets.
 *
 * @package A11yBlockChecker
 */

namespace A11yBlockChecker;

defined( 'ABSPATH' ) || exit;

/**
 * Loads the compiled editor script and styles.
 */
class Assets {

	const HANDLE = 'a11y-block-checker-editor';

	/**
	 * Hooks into WordPress.
	 */
	public function register(): void {
		add_action( 'enqueue_block_editor_assets', array( $this, 'enqueue_editor_assets' ) );
	}

	/**
	 * Enqueues the editor script with the dependencies generated at build time.
	 */
	public function enqueue_editor_assets(): void {
		$screen = get_current_screen();

		// The hook also fires in the widgets editor, which does not support wp-editor.
		if ( ! $screen || ! in_array( $screen->base, array( 'post', 'site-editor' ), true ) ) {
			return;
		}

		$asset_file = plugin_dir_path( PLUGIN_FILE ) . 'build/index.asset.php';

		// The build folder is not versioned, so it is missing on a fresh clone.
		if ( ! is_readable( $asset_file ) ) {
			return;
		}

		$asset = require $asset_file;

		wp_enqueue_script(
			self::HANDLE,
			plugins_url( 'build/index.js', PLUGIN_FILE ),
			$asset['dependencies'],
			$asset['version'],
			true
		);

		wp_set_script_translations(
			self::HANDLE,
			'a11y-block-checker',
			plugin_dir_path( PLUGIN_FILE ) . 'languages'
		);

		wp_enqueue_style(
			self::HANDLE,
			plugins_url( 'build/index.css', PLUGIN_FILE ),
			array( 'wp-components' ),
			$asset['version']
		);
		wp_style_add_data( self::HANDLE, 'rtl', 'replace' );
	}
}
