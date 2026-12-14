import { describe, expect, it } from 'vitest';

import { checkBlocks } from '../../engine';
import headingHierarchy from '../heading-hierarchy';

const heading = ( level, clientId = `h${ level }` ) => ( {
	name: 'core/heading',
	clientId,
	attributes: { level },
	innerBlocks: [],
} );

const check = ( ...blocks ) => checkBlocks( blocks, [ headingHierarchy ] );

describe( 'headingHierarchy', () => {
	it( 'flags a skipped level', () => {
		const issues = check( heading( 2 ), heading( 4 ) );

		expect( issues ).toEqual( [
			{
				ruleId: 'heading-hierarchy',
				severity: 'warning',
				message:
					'Heading level skipped: H4 follows H2. Use H3 instead.',
				clientId: 'h4',
			},
		] );
	} );

	it( 'accepts sequential levels and going back up', () => {
		expect(
			check( heading( 2 ), heading( 3 ), heading( 4 ), heading( 2 ) )
		).toEqual( [] );
	} );

	it( 'expects content to start at H2, below the post title', () => {
		expect( check( heading( 2 ) ) ).toEqual( [] );
		expect( check( heading( 3 ) ) ).toHaveLength( 1 );
	} );

	it( 'treats a heading without a level as H2', () => {
		expect( check( heading( undefined ), heading( 3 ) ) ).toEqual( [] );
	} );

	it( 'compares headings across nested blocks', () => {
		const group = {
			name: 'core/group',
			clientId: 'group',
			attributes: {},
			innerBlocks: [ heading( 4 ) ],
		};

		expect( check( heading( 2 ), group ) ).toHaveLength( 1 );
		expect( check( heading( 2 ), heading( 3 ), group ) ).toEqual( [] );
	} );
} );
