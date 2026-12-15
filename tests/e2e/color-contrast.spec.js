const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

const CONTENT = `
<!-- wp:paragraph {"style":{"color":{"text":"#aaaaaa"}}} -->
<p class="has-text-color" style="color:#aaaaaa">Light gray text</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"style":{"color":{"text":"#111111","background":"#ffffff"}}} -->
<p class="has-text-color has-background" style="color:#111111;background-color:#ffffff">Readable text</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button {"style":{"color":{"background":"#ffff00"}}} -->
<div class="wp-block-button"><a class="wp-block-button__link has-background wp-element-button" style="background-color:#ffff00">Buy now</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons -->
`;

const openSidebar = ( page ) =>
	page
		.getByRole( 'region', { name: 'Editor top bar' } )
		.getByRole( 'button', { name: 'Accessibility', exact: true } )
		.click();

test.describe( 'Color contrast', () => {
	let sidebar;

	test.beforeAll( async ( { requestUtils } ) => {
		await requestUtils.activateTheme( 'twentytwentyfive' );
	} );

	test.beforeEach( async ( { admin, editor, page } ) => {
		await admin.createNewPost();
		await editor.setContent( CONTENT );
		await openSidebar( page );
		sidebar = page.getByRole( 'region', { name: 'Editor settings' } );
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
	} );

	const contrastIssues = () =>
		sidebar.getByRole( 'button', { name: /Text contrast is/ } );

	test( 'flags low contrast, including colors from the theme', async () => {
		// The light paragraph, and the button whose white text comes from the theme.
		await expect( contrastIssues() ).toHaveCount( 2 );
		await expect(
			sidebar.getByRole( 'button', { name: /Paragraph.*2\.32:1/ } )
		).toBeVisible();
		await expect(
			sidebar.getByRole( 'button', { name: /Button.*1\.0\d:1/ } )
		).toBeVisible();
	} );

	test( 'updates when a color changes', async ( { page } ) => {
		await page.evaluate( () => {
			const { select, dispatch } = window.wp.data;
			const [ paragraph ] = select( 'core/block-editor' ).getBlocks();

			dispatch( 'core/block-editor' ).updateBlockAttributes(
				paragraph.clientId,
				{ style: { color: { text: '#333333' } } }
			);
		} );

		await expect( contrastIssues() ).toHaveCount( 1 );
	} );

	test( 'checks a saved post as soon as it opens', async ( {
		editor,
		page,
	} ) => {
		await editor.saveDraft();

		await page.reload();

		// Open the sidebar as soon as possible, while the canvas may still load.
		await openSidebar( page );

		await expect( contrastIssues() ).toHaveCount( 2 );
	} );
} );
