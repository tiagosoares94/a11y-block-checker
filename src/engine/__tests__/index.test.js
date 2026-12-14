import { describe, expect, it, vi } from 'vitest';

import { checkBlocks, flattenBlocks } from '..';

const block = ( clientId, innerBlocks = [] ) => ( {
	name: 'core/group',
	clientId,
	attributes: {},
	innerBlocks,
} );

const tree = [ block( 'a', [ block( 'b', [ block( 'c' ) ] ) ] ), block( 'd' ) ];

const flagEverything = ( { clientId } ) => [
	{ ruleId: 'test', severity: 'error', message: 'Test', clientId },
];

describe( 'flattenBlocks', () => {
	it( 'returns nested blocks in reading order', () => {
		expect(
			flattenBlocks( tree ).map( ( { clientId } ) => clientId )
		).toEqual( [ 'a', 'b', 'c', 'd' ] );
	} );
} );

describe( 'checkBlocks', () => {
	it( 'checks every block, including nested ones', () => {
		expect(
			checkBlocks( tree, [ flagEverything ] ).map(
				( { clientId } ) => clientId
			)
		).toEqual( [ 'a', 'b', 'c', 'd' ] );
	} );

	it( 'keeps running when a rule throws', () => {
		const consoleError = vi
			.spyOn( console, 'error' )
			.mockImplementation( () => {} );
		const brokenRule = () => {
			throw new Error( 'Broken' );
		};

		expect(
			checkBlocks( [ block( 'a' ) ], [ brokenRule, flagEverything ] )
		).toHaveLength( 1 );
		expect( consoleError ).toHaveBeenCalledOnce();

		consoleError.mockRestore();
	} );
} );
