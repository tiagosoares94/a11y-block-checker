const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

const IMAGE_URL =
	'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const CONTENT = `
<!-- wp:heading -->
<h2 class="wp-block-heading">Section</h2>
<!-- /wp:heading -->

<!-- wp:heading {"level":4} -->
<h4 class="wp-block-heading">Skipped</h4>
<!-- /wp:heading -->

<!-- wp:image -->
<figure class="wp-block-image"><img src="${ IMAGE_URL }" alt=""/></figure>
<!-- /wp:image -->
`;

const getSelectedBlockName = ( page ) =>
	page.evaluate(
		() =>
			window.wp.data.select( 'core/block-editor' ).getSelectedBlock()
				?.name
	);

const openSidebar = ( page ) =>
	page
		.getByRole( 'region', { name: 'Editor top bar' } )
		.getByRole( 'button', { name: 'Accessibility', exact: true } )
		.click();

test.describe( 'Accessibility sidebar', () => {
	let sidebar;

	test.beforeAll( async ( { requestUtils } ) => {
		await requestUtils.activateTheme( 'twentytwentyfive' );
	} );

	test.beforeEach( async ( { admin, editor, page } ) => {
		await admin.createNewPost( { title: 'Accessibility test' } );
		await editor.setContent( CONTENT );
		await openSidebar( page );
		sidebar = page.getByRole( 'region', { name: 'Editor settings' } );
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
	} );

	test( 'groups issues by severity', async () => {
		await expect(
			sidebar.getByRole( 'button', { name: 'Errors (1)' } )
		).toBeVisible();
		await expect(
			sidebar.getByRole( 'button', { name: 'Warnings (1)' } )
		).toBeVisible();
	} );

	test( 'selects the block behind an issue', async ( { page } ) => {
		await sidebar
			.getByRole( 'button', { name: /Image has no alternative text/ } )
			.click();
		expect( await getSelectedBlockName( page ) ).toBe( 'core/image' );

		await sidebar.getByRole( 'button', { name: /H4 follows H2/ } ).click();
		expect( await getSelectedBlockName( page ) ).toBe( 'core/heading' );
	} );

	test( 'updates as the content changes', async ( { editor } ) => {
		await editor.setContent( '' );

		await expect( sidebar.getByText( 'No issues found.' ) ).toBeVisible();
	} );

	test( 'keeps checking the post when the template is visible', async ( {
		editor,
		page,
	} ) => {
		await page.evaluate( () =>
			window.wp.data
				.dispatch( 'core/editor' )
				.setRenderingMode( 'template-locked' )
		);

		await expect(
			editor.canvas.getByRole( 'document', { name: 'Block: Content' } )
		).toBeVisible();

		const issue = sidebar.getByRole( 'button', {
			name: /Image has no alternative text/,
		} );

		await expect( issue ).toHaveCount( 1 );
		await expect(
			sidebar.getByRole( 'button', { name: 'Warnings (1)' } )
		).toBeVisible();

		await issue.click();
		expect( await getSelectedBlockName( page ) ).toBe( 'core/image' );
	} );

	test( 'accepts an image marked as decorative', async ( {
		editor,
		page,
	} ) => {
		await sidebar
			.getByRole( 'button', { name: /Image has no alternative text/ } )
			.click();
		await editor.openDocumentSettingsSidebar();
		await page
			.getByRole( 'checkbox', { name: 'Mark as decorative' } )
			.check();
		await openSidebar( page );

		await expect(
			sidebar.getByRole( 'button', { name: 'Warnings (1)' } )
		).toBeVisible();
		await expect(
			sidebar.getByRole( 'button', { name: /^Errors/ } )
		).toBeHidden();
	} );

	test( 'adds alternative text from the sidebar', async ( { editor } ) => {
		const field = sidebar.getByRole( 'textbox', {
			name: 'Alternative text',
		} );

		await field.fill( 'A grey square' );
		await field.press( 'Enter' );

		await expect(
			sidebar.getByRole( 'button', { name: /^Errors/ } )
		).toBeHidden();
		await expect(
			editor.canvas.getByAltText( 'A grey square' )
		).toBeVisible();

		// The field is gone, so focus moves to the remaining issue.
		await expect(
			sidebar.getByRole( 'button', { name: /H4 follows H2/ } )
		).toBeFocused();
	} );

	test( 'marks an image as decorative from the sidebar', async ( {
		editor,
		page,
	} ) => {
		await sidebar
			.getByRole( 'button', { name: 'Mark as decorative' } )
			.click();

		await expect(
			sidebar.getByRole( 'button', { name: /^Errors/ } )
		).toBeHidden();

		const blocks = await editor.getBlocks();
		const image = blocks.find( ( { name } ) => name === 'core/image' );
		expect( image.attributes ).toMatchObject( {
			isDecorative: true,
			alt: '',
		} );

		await editor.openDocumentSettingsSidebar();
		await editor.canvas
			.getByRole( 'document', { name: 'Block: Image' } )
			.click();
		await expect(
			page.getByRole( 'checkbox', { name: 'Mark as decorative' } )
		).toBeChecked();
	} );

	test( 'does not save an empty description', async () => {
		await sidebar
			.getByRole( 'textbox', { name: 'Alternative text' } )
			.fill( '   ' );

		await expect(
			sidebar.getByRole( 'button', { name: 'Save' } )
		).toBeDisabled();
		await expect(
			sidebar.getByRole( 'button', { name: 'Errors (1)' } )
		).toBeVisible();
	} );
} );
