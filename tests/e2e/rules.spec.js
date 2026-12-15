const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

const CONTENT = `
<!-- wp:heading {"level":1} -->
<h1 class="wp-block-heading">Welcome</h1>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Our prices changed. <a href="/pricing">Click here</a> or <a href="/contact"></a>.</p>
<!-- /wp:paragraph -->

<!-- wp:table -->
<figure class="wp-block-table"><table><tbody><tr><td><a href="/docs">Read more</a></td></tr></tbody></table></figure>
<!-- /wp:table -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="/about">Learn more</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons -->
`;

test.describe( 'Rules in the editor', () => {
	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
	} );

	test( 'finds issues in real block content', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost();
		await editor.setContent( CONTENT );
		await page
			.getByRole( 'region', { name: 'Editor top bar' } )
			.getByRole( 'button', { name: 'Accessibility', exact: true } )
			.click();

		const sidebar = page.getByRole( 'region', { name: 'Editor settings' } );
		const issue = ( name ) => sidebar.getByRole( 'button', { name } );

		await expect( issue( /1 link has no text/ ) ).toHaveCount( 1 );
		await expect(
			issue( /post title is already the main heading/ )
		).toHaveCount( 1 );
		await expect( issue( /"Click here" does not say/ ) ).toHaveCount( 1 );
		await expect( issue( /"Read more" does not say/ ) ).toHaveCount( 1 );
		await expect( issue( /"Learn more" does not say/ ) ).toHaveCount( 1 );

		// Fixing the text clears the issue while editing.
		await editor.canvas
			.getByRole( 'textbox', { name: 'Button text' } )
			.click();
		await page.keyboard.press( 'End' );
		await page.keyboard.type( ' about us' );
		await expect( issue( /"Learn more" does not say/ ) ).toHaveCount( 0 );
	} );

	test( 'removes empty links from the sidebar', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost();
		await editor.setContent( `
<!-- wp:paragraph -->
<p>Talk to us <a href="/contact"></a>today.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph -->
<p><a href="/contact"><img src="/icon.png" alt=""></a> Contact</p>
<!-- /wp:paragraph -->
` );
		await page
			.getByRole( 'region', { name: 'Editor top bar' } )
			.getByRole( 'button', { name: 'Accessibility', exact: true } )
			.click();

		const sidebar = page.getByRole( 'region', { name: 'Editor settings' } );

		// The image link is fixed in place, so it offers no button.
		await expect(
			sidebar.getByRole( 'button', { name: /only an image/ } )
		).toBeVisible();
		await expect(
			sidebar.getByRole( 'button', { name: 'Remove empty links' } )
		).toHaveCount( 1 );

		await sidebar
			.getByRole( 'button', { name: 'Remove empty links' } )
			.click();

		await expect(
			sidebar.getByRole( 'button', { name: /1 link has no text/ } )
		).toBeHidden();

		const [ paragraph ] = await editor.getBlocks();
		expect( paragraph.attributes.content ).toBe( 'Talk to us today.' );
	} );
} );
