import { __, _n, sprintf } from '@wordpress/i18n';

import { getFragmentName, getLinks, isRemovableLink } from './utils/links';

const issue = ( clientId, message, fix ) => ( {
	ruleId: 'link-name',
	severity: 'error',
	message,
	clientId,
	...( fix && { fix } ),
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

	const unnamed = getLinks( block ).filter( ( link ) => ! link.name );
	const empty = unnamed.filter( isRemovableLink ).length;
	const withImage = unnamed.length - empty;
	const issues = [];

	// Empty links take no space in the editor, so they cannot be clicked.
	if ( empty ) {
		issues.push(
			issue(
				clientId,
				sprintf(
					/* translators: %d: number of links. */
					_n(
						'%d link has no text, so screen readers cannot announce it. It is invisible in the editor: remove it here.',
						'%d links have no text, so screen readers cannot announce them. They are invisible in the editor: remove them here.',
						empty,
						'a11y-block-checker'
					),
					empty
				),
				'remove-empty-links'
			)
		);
	}

	if ( withImage ) {
		issues.push(
			issue(
				clientId,
				sprintf(
					/* translators: %d: number of links. */
					_n(
						'%d link holds only an image without alternative text. Click the image in the text and describe where the link goes.',
						'%d links hold only images without alternative text. Click each image in the text and describe where its link goes.',
						withImage,
						'a11y-block-checker'
					),
					withImage
				)
			)
		);
	}

	return issues;
}
