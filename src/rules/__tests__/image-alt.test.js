import { describe, expect, it } from 'vitest';

import imageAlt from '../image-alt';

const image = ( attributes ) => ( {
	name: 'core/image',
	clientId: 'image-1',
	attributes: { url: 'https://example.com/cat.jpg', ...attributes },
} );

describe( 'imageAlt', () => {
	it.each( [ undefined, '', '   ' ] )( 'flags alt text %p', ( alt ) => {
		expect( imageAlt( image( { alt } ) ) ).toEqual( [
			{
				ruleId: 'image-alt',
				severity: 'error',
				message: expect.any( String ),
				clientId: 'image-1',
				fix: 'image-alt',
			},
		] );
	} );

	it( 'accepts an image with alt text', () => {
		expect( imageAlt( image( { alt: 'A sleeping cat' } ) ) ).toEqual( [] );
	} );

	it( 'accepts an image marked as decorative', () => {
		expect( imageAlt( image( { alt: '', isDecorative: true } ) ) ).toEqual(
			[]
		);
	} );

	it( 'ignores an empty image placeholder', () => {
		expect( imageAlt( image( { url: undefined } ) ) ).toEqual( [] );
	} );

	it( 'ignores other blocks', () => {
		expect(
			imageAlt( {
				name: 'core/paragraph',
				clientId: 'p',
				attributes: {},
			} )
		).toEqual( [] );
	} );
} );
