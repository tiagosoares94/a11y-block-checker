import { __ } from '@wordpress/i18n';

import { getFragmentName, getLinks } from './utils/links';

const issue = ( clientId, message ) => ( {
	ruleId: 'link-name',
	severity: 'error',
	message,
	clientId,
} );

/**
 * Flags links and buttons that screen readers cannot announce.
 *
 * @type {import('../engine').Rule}
 */
export default function linkName( block ) {
	const { name, attributes, clientId } = block;

	// A linked image takes its name from its alt text.
	if ( name === 'core/image' ) {
		return attributes.href && attributes.isDecorative
			? [
					issue(
						clientId,
						__(
							'Linked image is marked as decorative, so the link has no text. Describe the image instead.',
							'a11y-block-checker'
						)
					),
				]
			: [];
	}

	// The whole button is a link. Buttons with no content at all are not
	// displayed, so only content with no text, such as an icon, counts.
	if ( name === 'core/button' ) {
		const html = String( attributes.text ?? '' );

		return html.trim() && ! getFragmentName( html )
			? [
					issue(
						clientId,
						__(
							'Button has no text that screen readers can announce.',
							'a11y-block-checker'
						)
					),
				]
			: [];
	}

	return getLinks( block )
		.filter( ( link ) => ! link.name )
		.map( () =>
			issue(
				clientId,
				__(
					'Link has no text that screen readers can announce.',
					'a11y-block-checker'
				)
			)
		);
}
