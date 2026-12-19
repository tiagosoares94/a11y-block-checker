<?php
/**
 * Plugin settings.
 *
 * @package A11yBlockChecker
 */

namespace A11yBlockChecker;

defined( 'ABSPATH' ) || exit;

/**
 * Stores the settings and shares them with the editor.
 */
class Settings {

	const OPTION = 'a11y_block_checker_settings';

	const DEFAULTS = array(
		'block_publishing' => false,
	);

	/**
	 * Hooks into WordPress.
	 */
	public function register(): void {
		add_action( 'init', array( $this, 'register_setting' ) );
		add_filter( 'block_editor_settings_all', array( $this, 'add_editor_settings' ) );
	}

	/**
	 * Registers the option, which the settings page saves through the REST API.
	 */
	public function register_setting(): void {
		register_setting(
			'a11y_block_checker',
			self::OPTION,
			array(
				'type'              => 'object',
				'label'             => __( 'Accessibility checker settings', 'a11y-block-checker' ),
				'default'           => self::DEFAULTS,
				'sanitize_callback' => array( self::class, 'sanitize' ),
				'show_in_rest'      => array(
					'schema' => array(
						'type'                 => 'object',
						'properties'           => array(
							'block_publishing' => array(
								'type'        => 'boolean',
								'description' => __( 'Whether posts with accessibility errors cannot be published from the editor.', 'a11y-block-checker' ),
							),
						),
						'additionalProperties' => false,
					),
				),
			)
		);
	}

	/**
	 * Keeps only known settings, with the right types.
	 *
	 * @param mixed $value Raw value.
	 * @return array Settings.
	 */
	public static function sanitize( $value ): array {
		$value = wp_parse_args( is_array( $value ) ? $value : array(), self::DEFAULTS );

		return array(
			'block_publishing' => rest_sanitize_boolean( $value['block_publishing'] ),
		);
	}

	/**
	 * Adds the settings to the editor.
	 *
	 * The REST API only shows them to administrators, but they apply to every author.
	 *
	 * @param array $editor_settings Editor settings.
	 * @return array Editor settings.
	 */
	public function add_editor_settings( array $editor_settings ): array {
		$settings = self::sanitize( get_option( self::OPTION ) );

		$editor_settings['a11yBlockChecker'] = array(
			'blockPublishing' => $settings['block_publishing'],
		);

		return $editor_settings;
	}
}
