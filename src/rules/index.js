import { applyFilters } from '@wordpress/hooks';

import colorContrast from './color-contrast';
import genericLinkText from './generic-link-text';
import headingHierarchy from './heading-hierarchy';
import imageAlt from './image-alt';
import linkName from './link-name';
import multipleH1 from './multiple-h1';

/**
 * Returns the active rules, including those added by other plugins.
 *
 * @return {import('../engine').Rule[]} Active rules.
 */
export function getRules() {
	return applyFilters( 'a11yChecker.rules', [
		imageAlt,
		headingHierarchy,
		multipleH1,
		linkName,
		genericLinkText,
		colorContrast,
	] );
}
