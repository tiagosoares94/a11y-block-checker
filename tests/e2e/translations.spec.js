const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

test.describe( 'Brazilian Portuguese', () => {
	test.beforeAll( async ( { requestUtils } ) => {
		await requestUtils.updateSiteSettings( { language: 'pt_BR' } );
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.updateSiteSettings( { language: '' } );
		await requestUtils.deleteAllPosts();
	} );

	test( 'translates the settings page', async ( { admin, page } ) => {
		await admin.visitAdminPage(
			'options-general.php',
			'page=a11y-block-checker'
		);

		// From PHP.
		await expect(
			page.getByRole( 'heading', {
				name: 'Verificador de acessibilidade',
			} )
		).toBeVisible();

		// From JavaScript.
		await expect(
			page.getByRole( 'checkbox', {
				name: 'Bloquear a publicação quando houver erros',
			} )
		).toBeVisible();
	} );

	test( 'translates issues in the editor', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost( { title: 'Escritório' } );
		await editor.setContent( `
<!-- wp:heading {"level":4} -->
<h4 class="wp-block-heading">Nível pulado</h4>
<!-- /wp:heading -->
` );
		await page
			.getByRole( 'button', { name: 'Acessibilidade', exact: true } )
			.click();

		await expect(
			page.getByRole( 'button', {
				name: /Nível de título pulado: H4 vem depois de H1\. Use H2\./,
			} )
		).toBeVisible();
	} );
} );
