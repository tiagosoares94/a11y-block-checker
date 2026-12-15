const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

const IMAGE_URL =
	'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

test.describe( 'Synced patterns', () => {
	let pattern;

	test.beforeAll( async ( { requestUtils } ) => {
		pattern = await requestUtils.rest( {
			method: 'POST',
			path: '/wp/v2/blocks',
			data: {
				title: 'Call to action',
				status: 'publish',
				content: `
<!-- wp:heading {"level":4} -->
<h4 class="wp-block-heading">Questions?</h4>
<!-- /wp:heading -->

<!-- wp:image -->
<figure class="wp-block-image"><img src="${ IMAGE_URL }" alt=""/></figure>
<!-- /wp:image -->
`,
			},
		} );
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
		await requestUtils.rest( {
			method: 'DELETE',
			path: `/wp/v2/blocks/${ pattern.id }`,
			params: { force: true },
		} );
	} );

	test( 'checks pattern content and points to the pattern', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost();
		await editor.setContent( `
<!-- wp:heading -->
<h2 class="wp-block-heading">Contact</h2>
<!-- /wp:heading -->

<!-- wp:block {"ref":${ pattern.id }} /-->
` );
		await page
			.getByRole( 'region', { name: 'Editor top bar' } )
			.getByRole( 'button', { name: 'Accessibility', exact: true } )
			.click();

		const sidebar = page.getByRole( 'region', { name: 'Editor settings' } );

		// Headings inside the pattern are compared with the post's.
		const headingIssue = sidebar.getByRole( 'button', {
			name: /H4 follows H2.*edit the original pattern/,
		} );
		await expect( headingIssue ).toBeVisible();
		await expect(
			sidebar.getByRole( 'button', {
				name: /Call to action.*alternative text.*edit the original pattern/,
			} )
		).toBeVisible();

		// The content cannot be edited from the post, so no inline fix.
		await expect(
			sidebar.getByRole( 'textbox', { name: 'Alternative text' } )
		).toHaveCount( 0 );

		// Choosing an issue selects the pattern block, which is outlined.
		await headingIssue.click();
		const selected = await page.evaluate(
			() =>
				window.wp.data.select( 'core/block-editor' ).getSelectedBlock()
					?.name
		);
		expect( selected ).toBe( 'core/block' );
		await expect(
			editor.canvas.locator( '[data-type="core/block"]' )
		).toHaveClass( /a11y-block-checker-has-error/ );
	} );
} );
