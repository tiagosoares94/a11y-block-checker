import { addFilter, removeFilter } from '@wordpress/hooks';
import { afterEach, describe, expect, it } from 'vitest';

import genericLinkText, { normalizeLinkText } from '../generic-link-text';

const paragraph = ( content ) => ( {
	name: 'core/paragraph',
	clientId: 'p',
	attributes: { content },
} );

describe( 'genericLinkText', () => {
	afterEach( () =>
		removeFilter( 'a11yChecker.genericLinkTexts', 'test/spanish' )
	);

	it.each( [ 'click here', 'Read more »', 'SAIBA MAIS', 'Clique aqui.' ] )(
		'flags %p',
		( text ) => {
			expect(
				genericLinkText( paragraph( `<a href="/a">${ text }</a>` ) )
			).toEqual( [
				{
					ruleId: 'generic-link-text',
					severity: 'warning',
					message: expect.stringContaining( text ),
					clientId: 'p',
				},
			] );
		}
	);

	it( 'accepts descriptive link text', () => {
		expect(
			genericLinkText(
				paragraph( '<a href="/a">Read more about pricing</a>' )
			)
		).toEqual( [] );
	} );

	it( 'ignores the same words outside links', () => {
		expect( genericLinkText( paragraph( 'Click here' ) ) ).toEqual( [] );
	} );

	it( 'checks button text', () => {
		expect(
			genericLinkText( {
				name: 'core/button',
				clientId: 'b',
				attributes: { text: 'Learn more' },
			} )
		).toHaveLength( 1 );
	} );

	it( 'lets other plugins add texts in more languages', () => {
		addFilter(
			'a11yChecker.genericLinkTexts',
			'test/spanish',
			( texts ) => [ ...texts, 'haga clic aquí' ]
		);

		expect(
			genericLinkText( paragraph( '<a href="/a">Haga clic aquí</a>' ) )
		).toHaveLength( 1 );
	} );
} );

describe( 'normalizeLinkText', () => {
	it.each( [
		[ '  Read   More »', 'read more' ],
		[ '→ Saiba mais!', 'saiba mais' ],
		[ 'Read more about it', 'read more about it' ],
	] )( 'normalizes %p', ( text, expected ) => {
		expect( normalizeLinkText( text ) ).toBe( expected );
	} );
} );
