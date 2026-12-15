import { describe, expect, it } from 'vitest';

import linkName from '../link-name';

const block = ( name, attributes ) => ( {
	name,
	clientId: 'block',
	attributes,
} );
const paragraph = ( content ) => block( 'core/paragraph', { content } );

describe( 'linkName', () => {
	it.each( [
		'<a href="/a"></a>',
		'<a href="/a"> </a>',
		'<a href="/a"><img src="/i.png" alt=""></a>',
		'<a href="/a"><span aria-hidden="true">→</span></a>',
	] )( 'flags an unnamed link: %s', ( html ) => {
		expect( linkName( paragraph( `See ${ html }` ) ) ).toEqual( [
			{
				ruleId: 'link-name',
				severity: 'error',
				message: expect.any( String ),
				clientId: 'block',
			},
		] );
	} );

	it.each( [
		'<a href="/a">Pricing</a>',
		'<a href="/a"><img src="/i.png" alt="Pricing"></a>',
		'<a href="/a" aria-label="Pricing">→</a>',
	] )( 'accepts a named link: %s', ( html ) => {
		expect( linkName( paragraph( html ) ) ).toEqual( [] );
	} );

	it( 'ignores anchors without href', () => {
		expect( linkName( paragraph( '<a id="top"></a>' ) ) ).toEqual( [] );
	} );

	it( 'reads rich text objects and nested attributes', () => {
		const richText = {
			toHTMLString: () => '',
			toString: () => '<a href="/a"></a>',
		};
		const table = block( 'core/table', {
			body: [ { cells: [ { content: richText } ] } ],
		} );

		expect( linkName( table ) ).toHaveLength( 1 );
	} );

	it( 'flags each unnamed link', () => {
		expect(
			linkName( paragraph( '<a href="/a"></a> and <a href="/b"></a>' ) )
		).toHaveLength( 2 );
	} );

	describe( 'image', () => {
		it( 'flags a linked image marked as decorative', () => {
			expect(
				linkName(
					block( 'core/image', { href: '/a', isDecorative: true } )
				)
			).toHaveLength( 1 );
		} );

		it.each( [
			{ href: '/a', alt: 'Pricing' },
			{ isDecorative: true },
			// Missing alt text is reported by the image-alt rule.
			{ href: '/a', alt: '' },
		] )( 'accepts %p', ( attributes ) => {
			expect( linkName( block( 'core/image', attributes ) ) ).toEqual(
				[]
			);
		} );
	} );

	describe( 'button', () => {
		it( 'flags a button whose content has no text', () => {
			expect(
				linkName(
					block( 'core/button', {
						text: '<img src="/i.png" alt="">',
					} )
				)
			).toHaveLength( 1 );
		} );

		it.each( [ 'Buy now', '', undefined ] )(
			'accepts text %p, as empty buttons are not displayed',
			( text ) => {
				expect( linkName( block( 'core/button', { text } ) ) ).toEqual(
					[]
				);
			}
		);
	} );
} );
