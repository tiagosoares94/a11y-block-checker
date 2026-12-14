import { applyFilters } from '@wordpress/hooks';

import headingHierarchy from './heading-hierarchy';
import imageAlt from './image-alt';

/**
 * Returns the active rules, including those added by other plugins.
 *
 * @return {import('../engine').Rule[]} Active rules.
 */
export function getRules() {
	return applyFilters( 'a11yChecker.rules', [ imageAlt, headingHierarchy ] );
}
