const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

const OPTION = 'a11y_block_checker_settings';

const IMAGE_URL =
	'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const IMAGE_WITHOUT_ALT = `
<!-- wp:image -->
<figure class="wp-block-image"><img src="${ IMAGE_URL }" alt=""/></figure>
<!-- /wp:image -->
`;

const setBlockPublishing = ( requestUtils, value ) =>
	requestUtils.updateSiteSettings( {
		[ OPTION ]: { block_publishing: value },
	} );

const getPostStatus = ( page ) =>
	page.evaluate(
		() => window.wp.data.select( 'core/editor' ).getCurrentPost().status
	);

const publishButton = ( page, region ) =>
	page
		.getByRole( 'region', { name: region } )
		.getByRole( 'button', { name: 'Publish', exact: true } );

test.describe( 'Settings page', () => {
	test.beforeEach( async ( { requestUtils } ) => {
		await setBlockPublishing( requestUtils, false );
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await setBlockPublishing( requestUtils, false );
	} );

	test( 'saves the settings', async ( { admin, page } ) => {
		await admin.visitAdminPage(
			'options-general.php',
			'page=a11y-block-checker'
		);

		const toggle = page.getByRole( 'checkbox', {
			name: 'Block publishing when there are errors',
		} );
		await expect( toggle ).not.toBeChecked();
		await toggle.check();
		await page.getByRole( 'button', { name: 'Save settings' } ).click();
		await expect(
			page.locator( '.components-notice', { hasText: 'Settings saved.' } )
		).toBeVisible();

		await page.reload();
		await expect( toggle ).toBeChecked();
	} );
} );

test.describe( 'Block publishing', () => {
	test.beforeEach( async ( { requestUtils } ) => {
		await setBlockPublishing( requestUtils, true );
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await setBlockPublishing( requestUtils, false );
		await requestUtils.deleteAllPosts();
	} );

	test( 'blocks until the errors are fixed', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost( { title: 'Office' } );
		await editor.setContent( IMAGE_WITHOUT_ALT );

		// Drafts can still be saved.
		await editor.saveDraft();

		await publishButton( page, 'Editor top bar' ).click();
		const panel = page.getByRole( 'region', { name: 'Editor publish' } );
		const publish = publishButton( page, 'Editor publish' );

		await expect( publish ).toHaveAttribute( 'aria-disabled', 'true' );
		await expect(
			panel.locator( '.components-notice', {
				hasText: 'Fix the accessibility errors to publish.',
			} )
		).toBeVisible();

		await panel
			.getByRole( 'button', { name: 'Mark as decorative' } )
			.click();
		await expect( publish ).toHaveAttribute( 'aria-disabled', 'false' );
		await publish.click();
		await expect.poll( () => getPostStatus( page ) ).toBe( 'publish' );
	} );

	test( 'allows saving again after closing the panel', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost( { title: 'Office' } );
		await editor.setContent( IMAGE_WITHOUT_ALT );
		await publishButton( page, 'Editor top bar' ).click();
		await expect( publishButton( page, 'Editor publish' ) ).toHaveAttribute(
			'aria-disabled',
			'true'
		);

		await page
			.getByRole( 'region', { name: 'Editor publish' } )
			.getByRole( 'button', { name: 'Cancel' } )
			.click();
		await editor.saveDraft();
		expect( await getPostStatus( page ) ).toBe( 'draft' );
	} );

	test( 'blocks without the pre-publish panel', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost( { title: 'Office' } );
		await editor.setContent( IMAGE_WITHOUT_ALT );
		await editor.saveDraft();
		await page.evaluate( () =>
			window.wp.data.dispatch( 'core/editor' ).disablePublishSidebar()
		);

		try {
			await publishButton( page, 'Editor top bar' ).click();

			// The panel opens to show what to fix.
			const panel = page.getByRole( 'region', {
				name: 'Editor publish',
			} );
			await expect(
				panel.getByRole( 'button', { name: 'Accessibility: 1 error' } )
			).toBeVisible();
			await expect(
				page
					.getByRole( 'region', { name: 'Editor content' } )
					.getByText( 'Fix the accessibility errors to publish.' )
			).toBeVisible();
			await expect( page.getByText( 'Publishing failed' ) ).toBeHidden();
			expect( await getPostStatus( page ) ).toBe( 'draft' );

			// The failed attempt does not get in the way of the next draft.
			await panel.getByRole( 'button', { name: 'Cancel' } ).click();
			await page.evaluate( () =>
				window.wp.data
					.dispatch( 'core/editor' )
					.editPost( { title: 'Office tour' } )
			);
			await editor.saveDraft();
			expect( await getPostStatus( page ) ).toBe( 'draft' );
		} finally {
			await page.evaluate( () =>
				window.wp.data.dispatch( 'core/editor' ).enablePublishSidebar()
			);
		}
	} );

	test( 'allows updating published posts', async ( {
		admin,
		page,
		requestUtils,
	} ) => {
		const { id } = await requestUtils.createPost( {
			title: 'Old post',
			content: IMAGE_WITHOUT_ALT,
			status: 'publish',
		} );
		await admin.editPost( id );
		await page.evaluate( () =>
			window.wp.data
				.dispatch( 'core/editor' )
				.editPost( { title: 'Old post, updated' } )
		);
		await page
			.getByRole( 'region', { name: 'Editor top bar' } )
			.getByRole( 'button', { name: 'Save', exact: true } )
			.click();
		await expect
			.poll( () =>
				page.evaluate( () =>
					window.wp.data
						.select( 'core/editor' )
						.getCurrentPostAttribute( 'title' )
				)
			)
			.toBe( 'Old post, updated' );
	} );
} );
