import { __ } from '@wordpress/i18n';

/**
 * Flags H1 headings in the content: the post title is already the H1.
 *
 * @type {import('../engine').Rule}
 */
export default function multipleH1( { name, attributes, clientId } ) {
	if ( name !== 'core/heading' || attributes.level !== 1 ) {
		return [];
	}

	return [
		{
			ruleId: 'multiple-h1',
			severity: 'warning',
			message: __(
				'The post title is already the main heading (H1). Use H2 for sections.',
				'a11y-block-checker'
			),
			clientId,
		},
	];
}
