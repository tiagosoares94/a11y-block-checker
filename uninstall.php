<?php
/**
 * Removes the plugin data when it is deleted.
 *
 * @package A11yBlockChecker
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

if ( is_multisite() ) {
	$a11y_block_checker_sites = get_sites(
		array(
			'fields' => 'ids',
			'number' => 0,
		)
	);

	foreach ( $a11y_block_checker_sites as $a11y_block_checker_site ) {
		delete_blog_option( $a11y_block_checker_site, 'a11y_block_checker_settings' );
	}
} else {
	delete_option( 'a11y_block_checker_settings' );
}
