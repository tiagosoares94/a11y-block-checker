const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

const IMAGE_URL =
	'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const CONTENT = `
<!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Skipped level</h3>
<!-- /wp:heading -->

<!-- wp:image -->
<figure class="wp-block-image"><img src="${ IMAGE_URL }" alt=""/></figure>
<!-- /wp:image -->

<!-- wp:paragraph -->
<p>No issues here.</p>
<!-- /wp:paragraph -->
`;

test.describe( 'Block indicators', () => {
	test.beforeEach( async ( { admin, editor } ) => {
		await admin.createNewPost();
		await editor.setContent( CONTENT );
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
	} );

	test( 'outlines blocks with issues while the sidebar is open', async ( {
		editor,
		page,
	} ) => {
		const heading = editor.canvas.getByRole( 'document', {
			name: 'Block: Heading',
		} );
		const image = editor.canvas.getByRole( 'document', {
			name: 'Block: Image',
		} );
		const paragraph = editor.canvas.getByRole( 'document', {
			name: 'Block: Paragraph',
		} );

		// Not while writing.
		await expect( image ).not.toHaveClass( /a11y-block-checker-has-/ );

		await page
			.getByRole( 'region', { name: 'Editor top bar' } )
			.getByRole( 'button', { name: 'Accessibility', exact: true } )
			.click();

		await expect( image ).toHaveClass( /a11y-block-checker-has-error/ );
		await expect( heading ).toHaveClass( /a11y-block-checker-has-warning/ );
		await expect( paragraph ).not.toHaveClass( /a11y-block-checker-has-/ );

		// The canvas loads the outline styles.
		await expect( image ).toHaveCSS( 'outline-style', 'dashed' );
	} );

	test( 'opens the sidebar from the block toolbar', async ( {
		editor,
		page,
	} ) => {
		await editor.selectBlocks(
			editor.canvas.getByRole( 'document', { name: 'Block: Image' } )
		);

		await page
			.getByRole( 'toolbar', { name: 'Block tools' } )
			.getByRole( 'button', { name: '1 accessibility issue' } )
			.click();

		await expect(
			page
				.getByRole( 'region', { name: 'Editor settings' } )
				.getByRole( 'button', {
					name: /Image has no alternative text/,
				} )
		).toBeVisible();
	} );

	test( 'shows no toolbar button on blocks without issues', async ( {
		editor,
		page,
	} ) => {
		await editor.selectBlocks(
			editor.canvas.getByRole( 'document', { name: 'Block: Paragraph' } )
		);
		await editor.showBlockToolbar();

		await expect(
			page.getByRole( 'toolbar', { name: 'Block tools' } )
		).toBeVisible();
		await expect(
			page.getByRole( 'button', { name: /accessibility issue/ } )
		).toHaveCount( 0 );
	} );
} );
