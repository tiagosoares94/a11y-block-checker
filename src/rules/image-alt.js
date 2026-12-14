import { __ } from '@wordpress/i18n';

/**
 * Flags images without alternative text, unless marked as decorative.
 *
 * @type {import('../engine').Rule}
 */
export default function imageAlt( { name, attributes, clientId } ) {
	if ( name !== 'core/image' ) {
		return [];
	}

	const { url, alt, a11yCheckerDecorative } = attributes;

	// Without a URL the block is still an empty placeholder.
	if ( ! url || a11yCheckerDecorative || alt?.trim() ) {
		return [];
	}

	return [
		{
			ruleId: 'image-alt',
			severity: 'error',
			message: __(
				'Image has no alternative text. Describe it or mark it as decorative.',
				'a11y-block-checker'
			),
			clientId,
		},
	];
}
