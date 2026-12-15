import { describe, expect, it } from 'vitest';

import { removeEmptyLinks } from '../links';

class FakeRichText {
	constructor( html ) {
		this.html = html;
	}

	static fromHTMLString( html ) {
		return new FakeRichText( html );
	}

	toHTMLString() {
		return this.html;
	}

	toString() {
		return this.html;
	}
}

describe( 'removeEmptyLinks', () => {
	it( 'unwraps empty links and keeps hidden content', () => {
		expect(
			removeEmptyLinks( {
				content:
					'Call <a href="/a"></a>us<a href="/b"><span aria-hidden="true">→</span></a>',
			} )
		).toEqual( {
			content: 'Call us<span aria-hidden="true">→</span>',
		} );
	} );

	it( 'keeps named links and links that hold an image', () => {
		const attributes = {
			content:
				'<a href="/a">Pricing</a> <a href="/b"><img src="/i.png" alt=""></a>',
		};

		expect( removeEmptyLinks( attributes ) ).toEqual( {} );
	} );

	it( 'returns rich text as rich text', () => {
		const { content } = removeEmptyLinks( {
			content: new FakeRichText( 'Hi<a href="/a"></a>' ),
		} );

		expect( content ).toBeInstanceOf( FakeRichText );
		expect( String( content ) ).toBe( 'Hi' );
	} );

	it( 'updates nested values and leaves the rest untouched', () => {
		const head = [ { cells: [ { content: 'Name' } ] } ];
		const attributes = {
			head,
			body: [
				{ cells: [ { content: '<a href="/a"></a>Row', tag: 'td' } ] },
			],
		};

		const updated = removeEmptyLinks( attributes );

		expect( updated ).toEqual( {
			body: [ { cells: [ { content: 'Row', tag: 'td' } ] } ],
		} );
		expect( attributes.body[ 0 ].cells[ 0 ].content ).toBe(
			'<a href="/a"></a>Row'
		);
	} );
} );
