import { useEffect, useState } from '@wordpress/element';

import { blend } from '../rules/utils/contrast';

/**
 * @typedef {import('../rules/utils/contrast').Rgba} Rgba
 *
 * @typedef {Object} CanvasStyle
 * @property {Rgba}      text       Text color.
 * @property {Rgba|null} background Opaque background, or null when it is
 *                                  a gradient or an image.
 * @property {number}    fontSize   Font size in pixels.
 * @property {number}    fontWeight Numeric font weight.
 */

const WHITE = [ 255, 255, 255, 1 ];

let colorContext;

/**
 * Converts any CSS color, such as `oklch()`, to sRGB by painting it.
 *
 * @param {string} color CSS color.
 * @return {Rgba} Color.
 */
function toRgba( color ) {
	colorContext ??= document
		.createElement( 'canvas' )
		.getContext( '2d', { willReadFrequently: true } );

	colorContext.clearRect( 0, 0, 1, 1 );
	colorContext.fillStyle = color;
	colorContext.fillRect( 0, 0, 1, 1 );

	const [ r, g, b, a ] = colorContext.getImageData( 0, 0, 1, 1 ).data;

	return [ r, g, b, a / 255 ];
}

/**
 * Finds the color behind an element, stacking translucent backgrounds
 * until an opaque one is reached.
 *
 * @param {Element} element Element.
 * @return {Rgba|null} Opaque background, or null for gradients and images.
 */
function getBackground( element ) {
	const layers = [];

	for ( let node = element; node; node = node.parentElement ) {
		const style = node.ownerDocument.defaultView.getComputedStyle( node );

		if ( style.backgroundImage !== 'none' ) {
			return null;
		}

		const color = toRgba( style.backgroundColor );

		if ( color[ 3 ] > 0 ) {
			layers.push( color );
		}

		if ( color[ 3 ] === 1 ) {
			break;
		}
	}

	// Without an opaque layer, the page behind the canvas is white.
	return layers.reduceRight(
		( background, layer ) => blend( layer, background ),
		WHITE
	);
}

/**
 * Reads the rendered colors and font of a block.
 *
 * @param {Document} doc      Editor canvas document.
 * @param {string}   clientId Block client ID.
 * @return {CanvasStyle|undefined} Style, if the block is rendered.
 */
function readStyle( doc, clientId ) {
	const wrapper = doc.getElementById( `block-${ clientId }` );

	// A Button's colors are on its inner link, not on the wrapper.
	const element =
		wrapper?.querySelector( '.wp-block-button__link' ) ?? wrapper;

	if ( ! element ) {
		return undefined;
	}

	const style = doc.defaultView.getComputedStyle( element );

	return {
		text: toRgba( style.color ),
		background: getBackground( element ),
		fontSize: parseFloat( style.fontSize ),
		fontWeight: parseInt( style.fontWeight, 10 ),
	};
}

const getCanvasDocument = () =>
	document.querySelector( 'iframe[name="editor-canvas"]' )?.contentDocument ??
	document;

const NO_STYLES = {};

/**
 * Reads the rendered styles of the given blocks from the editor canvas.
 *
 * The canvas applies some styles a render or more after an attribute changes,
 * and loads theme styles late, so styles are read again whenever the canvas
 * changes, at most once per frame.
 *
 * @param {Object[]} blocks Blocks to read.
 * @return {Object<string, CanvasStyle>} Styles, by client ID.
 */
export default function useCanvasStyles( blocks ) {
	const [ styles, setStyles ] = useState( NO_STYLES );

	useEffect( () => {
		if ( ! blocks.length ) {
			setStyles( NO_STYLES );
			return;
		}

		const doc = getCanvasDocument();
		let frame;

		const read = () => {
			frame = undefined;

			const next = Object.fromEntries(
				blocks.map( ( { clientId } ) => [
					clientId,
					readStyle( doc, clientId ),
				] )
			);

			// Keep the same object when nothing changed, to skip a new check.
			setStyles( ( previous ) =>
				JSON.stringify( previous ) === JSON.stringify( next )
					? previous
					: next
			);
		};

		const schedule = () => {
			frame ??= doc.defaultView.requestAnimationFrame( read );
		};

		// Inline styles, classes and added stylesheets can all change colors.
		const observer = new doc.defaultView.MutationObserver( schedule );
		observer.observe( doc.documentElement, {
			attributes: true,
			attributeFilter: [ 'style', 'class' ],
			childList: true,
			subtree: true,
		} );

		schedule();

		return () => {
			observer.disconnect();
			if ( frame ) {
				doc.defaultView.cancelAnimationFrame( frame );
			}
		};
	}, [ blocks ] );

	return styles;
}
