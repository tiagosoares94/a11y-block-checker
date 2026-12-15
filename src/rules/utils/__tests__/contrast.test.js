import { describe, expect, it } from 'vitest';

import { blend, getContrastRatio, isLargeText } from '../contrast';

const BLACK = [ 0, 0, 0, 1 ];
const WHITE = [ 255, 255, 255, 1 ];

describe( 'getContrastRatio', () => {
	it( 'matches the WCAG extremes', () => {
		expect( getContrastRatio( BLACK, WHITE ) ).toBeCloseTo( 21 );
		expect( getContrastRatio( WHITE, WHITE ) ).toBe( 1 );
	} );

	it( 'does not depend on which color is the text', () => {
		const gray = [ 118, 118, 118, 1 ];

		expect( getContrastRatio( gray, WHITE ) ).toBeCloseTo(
			getContrastRatio( WHITE, gray )
		);
	} );

	it( 'matches known values', () => {
		// #767676 on white is the lightest gray that passes AA.
		expect( getContrastRatio( [ 118, 118, 118, 1 ], WHITE ) ).toBeCloseTo(
			4.54,
			2
		);
		expect( getContrastRatio( [ 170, 170, 170, 1 ], WHITE ) ).toBeCloseTo(
			2.32,
			2
		);
	} );

	it( 'blends translucent text over the background', () => {
		const halfBlack = [ 0, 0, 0, 0.5 ];

		expect( getContrastRatio( halfBlack, WHITE ) ).toBeCloseTo(
			getContrastRatio( blend( halfBlack, WHITE ), WHITE )
		);
		expect( getContrastRatio( halfBlack, WHITE ) ).toBeLessThan( 21 );
	} );
} );

describe( 'isLargeText', () => {
	it.each( [
		[ 24, 400, true ],
		[ 23, 400, false ],
		[ 19, 700, true ],
		[ 18, 700, false ],
		[ 19, 600, false ],
	] )( '%ipx at weight %i is large: %p', ( size, weight, expected ) => {
		expect( isLargeText( size, weight ) ).toBe( expected );
	} );
} );
