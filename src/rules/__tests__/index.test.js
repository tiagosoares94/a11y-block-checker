import { afterEach, describe, expect, it } from 'vitest';

import { addFilter, removeFilter } from '@wordpress/hooks';

import { getRules } from '..';

describe( 'getRules', () => {
	afterEach( () => removeFilter( 'a11yChecker.rules', 'test/custom-rule' ) );

	it( 'lets other plugins register rules', () => {
		const customRule = () => [];
		const builtInRules = getRules();

		addFilter( 'a11yChecker.rules', 'test/custom-rule', ( rules ) => [
			...rules,
			customRule,
		] );

		expect( getRules() ).toEqual( [ ...builtInRules, customRule ] );
	} );
} );
