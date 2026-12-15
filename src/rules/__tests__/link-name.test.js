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
		'<a href="/a"><span aria-hidden="true">→</span></a>',
	] )( 'flags an empty link and offers to remove it: %s', ( html ) => {
		expect( linkName( paragraph( `See ${ html }` ) ) ).toEqual( [
			{
				ruleId: 'link-name',
				severity: 'error',
				message: expect.stringContaining( '1 link has no text' ),
				clientId: 'block',
				fix: 'remove-empty-links',
			},
		] );
	} );

	it( 'asks for alt text when the link holds an image', () => {
		const [ issue ] = linkName(
			paragraph( '<a href="/a"><img src="/i.png" alt=""></a>' )
		);

		expect( issue.message ).toContain( 'only an image' );
		expect( issue ).not.toHaveProperty( 'fix' );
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

	it( 'reports all empty links of a block in one issue', () => {
		const issues = linkName(
			paragraph( '<a href="/a"></a> and <a href="/b"></a>' )
		);

		expect( issues ).toHaveLength( 1 );
		expect( issues[ 0 ].message ).toContain( '2 links have no text' );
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
