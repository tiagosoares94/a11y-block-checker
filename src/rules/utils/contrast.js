/**
 * Color math from WCAG 2.2. Colors are `[ r, g, b, a ]`: channels from
 * 0 to 255 and alpha from 0 to 1.
 *
 * @see https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio
 */

/**
 * @typedef {[number, number, number, number]} Rgba
 */

const toLinear = ( channel ) => {
	const value = channel / 255;

	return value <= 0.04045
		? value / 12.92
		: ( ( value + 0.055 ) / 1.055 ) ** 2.4;
};

/**
 * Returns the relative luminance of an opaque color.
 *
 * @param {Rgba} color Color.
 * @return {number} Luminance, from 0 to 1.
 */
export function getLuminance( [ r, g, b ] ) {
	return (
		0.2126 * toLinear( r ) + 0.7152 * toLinear( g ) + 0.0722 * toLinear( b )
	);
}

/**
 * Paints a translucent color over an opaque one.
 *
 * @param {Rgba} top    Color on top.
 * @param {Rgba} bottom Opaque color below.
 * @return {Rgba} Resulting opaque color.
 */
export function blend( top, bottom ) {
	const alpha = top[ 3 ];

	return [
		...[ 0, 1, 2 ].map(
			( i ) => top[ i ] * alpha + bottom[ i ] * ( 1 - alpha )
		),
		1,
	];
}

/**
 * Returns the contrast ratio between text and its background.
 *
 * @param {Rgba} text       Text color.
 * @param {Rgba} background Opaque background color.
 * @return {number} Ratio, from 1 to 21.
 */
export function getContrastRatio( text, background ) {
	const [ lighter, darker ] = [
		getLuminance( blend( text, background ) ),
		getLuminance( background ),
	].sort( ( a, b ) => b - a );

	return ( lighter + 0.05 ) / ( darker + 0.05 );
}

/**
 * Whether text counts as large: at least 18pt, or 14pt when bold.
 *
 * @param {number} fontSize   Font size in pixels.
 * @param {number} fontWeight Numeric font weight.
 * @return {boolean} Whether the text is large.
 */
export function isLargeText( fontSize, fontWeight ) {
	// 18pt and 14pt in CSS pixels.
	return fontSize >= 24 || ( fontWeight >= 700 && fontSize >= 18.66 );
}
