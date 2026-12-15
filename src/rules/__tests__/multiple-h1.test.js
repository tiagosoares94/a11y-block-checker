import { describe, expect, it } from 'vitest';

import multipleH1 from '../multiple-h1';

const heading = ( level ) => ( {
	name: 'core/heading',
	clientId: 'heading',
	attributes: { level },
} );

describe( 'multipleH1', () => {
	it( 'flags an H1 in the content', () => {
		expect( multipleH1( heading( 1 ) ) ).toEqual( [
			{
				ruleId: 'multiple-h1',
				severity: 'warning',
				message: expect.any( String ),
				clientId: 'heading',
			},
		] );
	} );

	it.each( [ 2, 3, undefined ] )( 'accepts level %p', ( level ) => {
		expect( multipleH1( heading( level ) ) ).toEqual( [] );
	} );

	it( 'ignores other blocks', () => {
		expect(
			multipleH1( {
				name: 'core/paragraph',
				clientId: 'p',
				attributes: {},
			} )
		).toEqual( [] );
	} );
} );
