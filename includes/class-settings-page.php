<?php
/**
 * Settings page.
 *
 * @package A11yBlockChecker
 */

namespace A11yBlockChecker;

defined( 'ABSPATH' ) || exit;

/**
 * Adds the page under Settings. Its content is rendered in JavaScript.
 */
class Settings_Page {

	const SLUG = 'a11y-block-checker';

	/**
	 * Hooks into WordPress.
	 */
	public function register(): void {
		add_action( 'admin_menu', array( $this, 'add_page' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
		add_filter( 'plugin_action_links_' . plugin_basename( PLUGIN_FILE ), array( $this, 'add_action_link' ) );
	}

	/**
	 * Adds the page to the Settings menu.
	 */
	public function add_page(): void {
		add_options_page(
			__( 'Accessibility Checker', 'a11y-block-checker' ),
			__( 'Accessibility Checker', 'a11y-block-checker' ),
			'manage_options',
			self::SLUG,
			array( $this, 'render' )
		);
	}

	/**
	 * Renders the page container.
	 */
	public function render(): void {
		?>
		<div class="wrap">
			<h1><?php echo esc_html( get_admin_page_title() ); ?></h1>
			<div id="a11y-block-checker-settings"></div>
		</div>
		<?php
	}

	/**
	 * Enqueues the page script and styles.
	 *
	 * @param string $hook_suffix Current admin page.
	 */
	public function enqueue_assets( string $hook_suffix ): void {
		if ( 'settings_page_' . self::SLUG === $hook_suffix ) {
			Assets::enqueue_entry( 'settings', 'a11y-block-checker-settings' );
		}
	}

	/**
	 * Links to the page from the Plugins screen.
	 *
	 * @param string[] $links Plugin action links.
	 * @return string[] Plugin action links.
	 */
	public function add_action_link( array $links ): array {
		if ( ! current_user_can( 'manage_options' ) ) {
			return $links;
		}

		$link = sprintf(
			'<a href="%s">%s</a>',
			esc_url( admin_url( 'options-general.php?page=' . self::SLUG ) ),
			esc_html__( 'Settings', 'a11y-block-checker' )
		);

		return array_merge( array( 'settings' => $link ), $links );
	}
}
