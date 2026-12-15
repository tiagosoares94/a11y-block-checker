import { applyFilters } from '@wordpress/hooks';
import { __, sprintf } from '@wordpress/i18n';

import { getFragmentName, getLinks } from './utils/links';

/**
 * Link texts that do not say where the link goes, in English and Portuguese.
 * Other languages can be added with the `a11yChecker.genericLinkTexts` filter.
 */
const GENERIC_LINK_TEXTS = [
	// English.
	'click',
	'click here',
	'continue',
	'continue reading',
	'go',
	'here',
	'learn more',
	'link',
	'more',
	'more info',
	'read more',
	'see more',
	'this',
	// Portuguese.
	'aqui',
	'clique',
	'clique aqui',
	'continue lendo',
	'leia mais',
	'mais',
	'saiba mais',
	'veja mais',
];

/**
 * Normalizes link text for comparison: lowercase, without surrounding
 * punctuation or arrows, as in "Read more »".
 *
 * @param {string} text Link text.
 * @return {string} Normalized text.
 */
export function normalizeLinkText( text ) {
	return text
		.toLowerCase()
		.replace( /^[\s\p{P}\p{S}]+|[\s\p{P}\p{S}]+$/gu, '' )
		.replace( /\s+/g, ' ' );
}

/**
 * Flags links whose text, such as "click here", does not describe where
 * they go.
 *
 * @type {import('../engine').Rule}
 */
export default function genericLinkText( block ) {
	const genericTexts = new Set(
		applyFilters( 'a11yChecker.genericLinkTexts', GENERIC_LINK_TEXTS ).map(
			normalizeLinkText
		)
	);

	const names =
		block.name === 'core/button'
			? [ getFragmentName( String( block.attributes.text ?? '' ) ) ]
			: getLinks( block ).map( ( link ) => link.name );

	return names
		.filter(
			( name ) => name && genericTexts.has( normalizeLinkText( name ) )
		)
		.map( ( name ) => ( {
			ruleId: 'generic-link-text',
			severity: 'warning',
			message: sprintf(
				/* translators: %s: link text, such as "click here". */
				__(
					'Link text "%s" does not say where the link goes. Describe the destination instead.',
					'a11y-block-checker'
				),
				name
			),
			clientId: block.clientId,
		} ) );
}
