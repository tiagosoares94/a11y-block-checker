import { describe, expect, it } from 'vitest';

import colorContrast, { hasCustomColors } from '../color-contrast';

const WHITE = [ 255, 255, 255, 1 ];
const LIGHT_GRAY = [ 170, 170, 170, 1 ];
const DARK_GRAY = [ 68, 68, 68, 1 ];

const paragraph = ( attributes = { textColor: 'contrast' } ) => ( {
	name: 'core/paragraph',
	clientId: 'p',
	attributes,
} );

const context = ( style ) => ( {
	styles: {
		p: { background: WHITE, fontSize: 16, fontWeight: 400, ...style },
	},
} );

describe( 'colorContrast', () => {
	it( 'flags text below 4.5:1', () => {
		expect(
			colorContrast( paragraph(), context( { text: LIGHT_GRAY } ) )
		).toEqual( [
			{
				ruleId: 'color-contrast',
				severity: 'error',
				message: expect.stringContaining( '2.32:1' ),
				clientId: 'p',
			},
		] );
	} );

	it( 'accepts text at 4.5:1 or above', () => {
		expect(
			colorContrast( paragraph(), context( { text: DARK_GRAY } ) )
		).toEqual( [] );
	} );

	it( 'allows 3:1 for large text', () => {
		const midGray = [ 140, 140, 140, 1 ];

		expect(
			colorContrast( paragraph(), context( { text: midGray } ) )
		).toHaveLength( 1 );
		expect(
			colorContrast(
				paragraph(),
				context( { text: midGray, fontSize: 24 } )
			)
		).toEqual( [] );
	} );

	it( 'never rounds the ratio up', () => {
		// 4.4999:1 must read 4.49, not 4.50.
		const [ issue ] = colorContrast(
			paragraph(),
			context( { text: [ 119, 119, 119, 1 ] } )
		);

		expect( issue.message ).toMatch( /4\.4\d:1/ );
	} );

	it( 'skips backgrounds it cannot measure, such as gradients', () => {
		expect(
			colorContrast(
				paragraph(),
				context( { text: LIGHT_GRAY, background: null } )
			)
		).toEqual( [] );
	} );

	it( 'skips blocks the canvas has not rendered', () => {
		expect( colorContrast( paragraph(), { styles: {} } ) ).toEqual( [] );
		expect( colorContrast( paragraph(), {} ) ).toEqual( [] );
	} );

	it( 'skips blocks without custom colors', () => {
		expect(
			colorContrast( paragraph( {} ), context( { text: LIGHT_GRAY } ) )
		).toEqual( [] );
	} );
} );

describe( 'hasCustomColors', () => {
	it.each( [
		{ textColor: 'accent' },
		{ backgroundColor: 'base' },
		{ gradient: 'vivid' },
		{ style: { color: { text: '#aaa' } } },
		{ style: { color: { background: '#fff' } } },
	] )( 'detects %p', ( attributes ) => {
		expect( hasCustomColors( paragraph( attributes ) ) ).toBe( true );
		expect( hasCustomColors( { name: 'core/button', attributes } ) ).toBe(
			true
		);
	} );

	it( 'ignores other blocks and blocks without colors', () => {
		expect( hasCustomColors( paragraph( {} ) ) ).toBe( false );
		expect(
			hasCustomColors( {
				name: 'core/heading',
				attributes: { textColor: 'accent' },
			} )
		).toBe( false );
	} );
} );
