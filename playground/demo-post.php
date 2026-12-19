<?php
/**
 * Creates the demo post for WordPress Playground, with an issue for each rule.
 *
 * Run once by blueprint.json. It is not part of the released plugin.
 *
 * @package A11yBlockChecker
 */

defined( 'ABSPATH' ) || exit;

$a11y_block_checker_image = esc_url( get_theme_file_uri( 'assets/images/coral-square.webp' ) );

$a11y_block_checker_content = <<<HTML
<!-- wp:paragraph -->
<p>This post is full of accessibility issues. Fix them from the Accessibility sidebar and watch the list get shorter.</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":1} -->
<h1 class="wp-block-heading">A second main heading</h1>
<!-- /wp:heading -->

<!-- wp:heading -->
<h2 class="wp-block-heading">Our reef trip</h2>
<!-- /wp:heading -->

<!-- wp:image {"width":"320px","sizeSlug":"full","linkDestination":"none"} -->
<figure class="wp-block-image size-full is-resized"><img src="{$a11y_block_checker_image}" alt="" style="width:320px"/></figure>
<!-- /wp:image -->

<!-- wp:heading {"level":4} -->
<h4 class="wp-block-heading">A heading that skips a level</h4>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>To see the full itinerary, <a href="https://example.com/itinerary">click here</a>.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"style":{"color":{"text":"#bbbbbb","background":"#ffffff"}}} -->
<p class="has-text-color has-background" style="color:#bbbbbb;background-color:#ffffff">Light gray text on white is hard to read.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p>Questions? Talk to us <a href="https://example.com/contact"></a>any day of the week.</p>
<!-- /wp:paragraph -->
HTML;

// The blueprint opens this post by ID, so it must not change.
wp_insert_post(
	wp_slash(
		array(
			'import_id'    => 1000,
			'post_title'   => 'Can you fix this post?',
			'post_content' => $a11y_block_checker_content,
			'post_status'  => 'draft',
			'post_author'  => 1,
		)
	)
);

// Skips the welcome guide, which would cover the editor.
update_user_meta(
	1,
	$GLOBALS['wpdb']->get_blog_prefix() . 'persisted_preferences',
	array(
		'core/edit-post' => array( 'welcomeGuide' => false ),
		'_modified'      => gmdate( 'c' ),
	)
);
