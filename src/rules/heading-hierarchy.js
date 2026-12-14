import { __, sprintf } from '@wordpress/i18n';

const DEFAULT_LEVEL = 2;

// The post title is the page's H1, so content is expected to start at H2.
const TITLE_LEVEL = 1;

const isHeading = ( { name } ) => name === 'core/heading';
const getLevel = ( { attributes } ) => attributes.level ?? DEFAULT_LEVEL;

/**
 * Flags headings that skip levels, such as an H2 followed by an H4.
 *
 * @type {import('../engine').Rule}
 */
export default function headingHierarchy( block, { blocks, index } ) {
	if ( ! isHeading( block ) ) {
		return [];
	}

	const previous = blocks.slice( 0, index ).findLast( isHeading );
	const previousLevel = previous ? getLevel( previous ) : TITLE_LEVEL;
	const level = getLevel( block );

	if ( level <= previousLevel + 1 ) {
		return [];
	}

	return [
		{
			ruleId: 'heading-hierarchy',
			severity: 'warning',
			message: sprintf(
				/* translators: 1: current heading level, 2: previous heading level, 3: expected heading level. */
				__(
					'Heading level skipped: H%1$d follows H%2$d. Use H%3$d instead.',
					'a11y-block-checker'
				),
				level,
				previousLevel,
				previousLevel + 1
			),
			clientId: block.clientId,
		},
	];
}
