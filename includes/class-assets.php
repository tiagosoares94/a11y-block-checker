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
		add_action( 'enqueue_block_assets', array( $this, 'enqueue_canvas_assets' ) );
	}

	/**
	 * Enqueues the editor script and styles.
	 */
	public function enqueue_editor_assets(): void {
		$screen = get_current_screen();

		// The hook also fires in the widgets editor, which does not support wp-editor.
		if ( ! $screen || ! in_array( $screen->base, array( 'post', 'site-editor' ), true ) ) {
			return;
		}

		self::enqueue_entry( 'index', self::HANDLE );
	}

	/**
	 * Enqueues a compiled script and its styles, with the dependencies generated at build time.
	 *
	 * @param string $entry  Name of the file in the build folder.
	 * @param string $handle Script and style handle.
	 */
	public static function enqueue_entry( string $entry, string $handle ): void {
		$asset_file = plugin_dir_path( PLUGIN_FILE ) . "build/{$entry}.asset.php";

		// The build folder is not versioned, so it is missing on a fresh clone.
		if ( ! is_readable( $asset_file ) ) {
			return;
		}

		$asset = require $asset_file;

		wp_enqueue_script(
			$handle,
			plugins_url( "build/{$entry}.js", PLUGIN_FILE ),
			$asset['dependencies'],
			$asset['version'],
			true
		);

		wp_set_script_translations(
			$handle,
			'a11y-block-checker',
			plugin_dir_path( PLUGIN_FILE ) . 'languages'
		);

		wp_enqueue_style(
			$handle,
			plugins_url( "build/{$entry}.css", PLUGIN_FILE ),
			array( 'wp-components' ),
			$asset['version']
		);
		wp_style_add_data( $handle, 'rtl', 'replace' );
	}

	/**
	 * Enqueues the styles for blocks with issues inside the editor canvas.
	 *
	 * The canvas is an iframe, which only loads styles from this hook.
	 */
	public function enqueue_canvas_assets(): void {
		// This hook also runs on the front end, where issues are never shown.
		if ( ! is_admin() ) {
			return;
		}

		$asset_file = plugin_dir_path( PLUGIN_FILE ) . 'build/canvas.asset.php';

		if ( ! is_readable( $asset_file ) ) {
			return;
		}

		$asset = require $asset_file;

		wp_enqueue_style(
			self::HANDLE . '-canvas',
			plugins_url( 'build/canvas.css', PLUGIN_FILE ),
			array(),
			$asset['version']
		);
		wp_style_add_data( self::HANDLE . '-canvas', 'rtl', 'replace' );
	}
}
