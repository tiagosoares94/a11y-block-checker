import { __, sprintf } from '@wordpress/i18n';

import { getContrastRatio, isLargeText } from './utils/contrast';

const CHECKED_BLOCKS = [ 'core/paragraph', 'core/button' ];

// WCAG 2.2 success criterion 1.4.3, level AA.
const MIN_RATIO = 4.5;
const MIN_RATIO_LARGE_TEXT = 3;

/**
 * Whether the author picked a text or background color for the block.
 *
 * @param {Object} block            Block.
 * @param {string} block.name       Block name.
 * @param {Object} block.attributes Block attributes.
 * @return {boolean} Whether the block has custom colors.
 */
export function hasCustomColors( { name, attributes } ) {
	if ( ! CHECKED_BLOCKS.includes( name ) ) {
		return false;
	}

	const { textColor, backgroundColor, gradient, style } = attributes;

	return !! (
		textColor ||
		backgroundColor ||
		gradient ||
		style?.color?.text ||
		style?.color?.background ||
		style?.color?.gradient
	);
}

// WCAG says the ratio must not be rounded up, so 4.499 must not read 4.5.
const formatRatio = ( ratio ) =>
	( Math.floor( ratio * 100 ) / 100 ).toFixed( 2 );

/**
 * Flags Paragraph and Button blocks with custom colors whose text does not
 * reach WCAG AA contrast.
 *
 * Colors come from the editor canvas, through `context.styles`, so that
 * inherited and theme colors count too.
 *
 * @type {import('../engine').Rule}
 */
export default function colorContrast( block, { styles } = {} ) {
	const style = styles?.[ block.clientId ];

	// Gradients and images have no single color to measure against.
	if ( ! hasCustomColors( block ) || ! style?.background ) {
		return [];
	}

	const ratio = getContrastRatio( style.text, style.background );
	const minRatio = isLargeText( style.fontSize, style.fontWeight )
		? MIN_RATIO_LARGE_TEXT
		: MIN_RATIO;

	if ( ratio >= minRatio ) {
		return [];
	}

	return [
		{
			ruleId: 'color-contrast',
			severity: 'error',
			message: sprintf(
				/* translators: 1: measured contrast ratio, 2: minimum ratio. */
				__(
					'Text contrast is %1$s:1, below the minimum of %2$s:1. Choose a darker or lighter color.',
					'a11y-block-checker'
				),
				formatRatio( ratio ),
				minRatio
			),
			clientId: block.clientId,
		},
	];
}
