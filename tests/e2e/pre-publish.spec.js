const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

const IMAGE_URL =
	'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const openPrePublishPanel = async ( page ) => {
	await page
		.getByRole( 'region', { name: 'Editor top bar' } )
		.getByRole( 'button', { name: 'Publish', exact: true } )
		.click();

	return page.getByRole( 'region', { name: 'Editor publish' } );
};

test.describe( 'Pre-publish panel', () => {
	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
	} );

	test( 'lists issues before publishing', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost( { title: 'Office' } );
		await editor.setContent( `
<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Skipped level</h3>
<!-- /wp:heading -->

<!-- wp:image -->
<figure class="wp-block-image"><img src="${ IMAGE_URL }" alt=""/></figure>
<!-- /wp:image -->
` );

		const panel = await openPrePublishPanel( page );

		// Open from the start, since there is an error.
		const toggle = panel.getByRole( 'button', {
			name: 'Accessibility: 1 error, 1 warning',
		} );
		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'true' );

		// Choosing an issue selects its block.
		await panel.getByRole( 'button', { name: /H3 follows H1/ } ).click();
		const selected = await page.evaluate(
			() =>
				window.wp.data.select( 'core/block-editor' ).getSelectedBlock()
					?.name
		);
		expect( selected ).toBe( 'core/heading' );

		// Inline fixes work here too.
		const field = panel.getByRole( 'textbox', {
			name: 'Alternative text',
		} );
		await field.fill( 'A grey square' );
		await field.press( 'Enter' );
		await expect(
			panel.getByRole( 'button', { name: 'Accessibility: 1 warning' } )
		).toBeVisible();
	} );

	test( 'stays closed when there are no issues', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost( { title: 'Office' } );
		await editor.setContent( `
<!-- wp:paragraph -->
<p>All good.</p>
<!-- /wp:paragraph -->
` );

		const panel = await openPrePublishPanel( page );
		// The name also holds the panel icon, so match its start.
		const toggle = panel.getByRole( 'button', {
			name: /^Accessibility$|^Accessibility\s/,
		} );

		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'false' );
		await toggle.click();
		await expect(
			panel.getByText( 'No accessibility issues found.' )
		).toBeVisible();
	} );
} );
