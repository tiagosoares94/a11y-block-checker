// Deep enough for table cells: attributes.body[ row ].cells[ cell ].content.
const MAX_DEPTH = 6;

const isRichText = ( value ) => typeof value?.toHTMLString === 'function';

/**
 * Applies a function to every rich text value in a block's attributes,
 * including nested ones such as table cells.
 *
 * Plain strings are included too: some blocks keep their HTML in them.
 *
 * @param {unknown}                  value Attribute value.
 * @param {(html: string) => string} fn    Receives and returns HTML.
 * @param {number}                   depth Current nesting depth.
 * @return {unknown} The value, with the same identity when unchanged.
 */
function mapHtml( value, fn, depth = 0 ) {
	if ( typeof value === 'string' ) {
		return fn( value );
	}

	if ( isRichText( value ) ) {
		const html = String( value );
		const updated = fn( html );

		return updated === html
			? value
			: value.constructor.fromHTMLString( updated );
	}

	if ( depth >= MAX_DEPTH || ! value || typeof value !== 'object' ) {
		return value;
	}

	const entries = Object.entries( value ).map( ( [ key, item ] ) => [
		key,
		mapHtml( item, fn, depth + 1 ),
	] );

	if ( entries.every( ( [ key, item ] ) => item === value[ key ] ) ) {
		return value;
	}

	return Array.isArray( value )
		? entries.map( ( [ , item ] ) => item )
		: Object.fromEntries( entries );
}

/**
 * Returns the HTML of every rich text value in a block's attributes.
 *
 * @param {Object} attributes Block attributes.
 * @return {string[]} HTML strings.
 */
function collectHtml( attributes ) {
	const html = [];

	mapHtml( attributes, ( value ) => {
		html.push( value );
		return value;
	} );

	return html;
}

const parse = ( html ) =>
	new window.DOMParser().parseFromString( html, 'text/html' ).body;

/**
 * Computes the text a screen reader announces for an element.
 *
 * Covers what rich text can hold: text, images with alt text and
 * `aria-label`. Content hidden with `aria-hidden` is skipped.
 *
 * @param {Node} node Element or text node.
 * @return {string} Accessible name, with whitespace collapsed.
 */
export function getAccessibleName( node ) {
	if ( node.nodeType === node.TEXT_NODE ) {
		return node.textContent.replace( /\s+/g, ' ' );
	}

	if ( node.nodeType !== node.ELEMENT_NODE ) {
		return '';
	}

	if ( node.getAttribute( 'aria-hidden' ) === 'true' ) {
		return '';
	}

	const label = node.getAttribute( 'aria-label' )?.trim();

	if ( label ) {
		return label;
	}

	if ( node.tagName === 'IMG' ) {
		return node.getAttribute( 'alt' ) ?? '';
	}

	return Array.from( node.childNodes, getAccessibleName )
		.join( '' )
		.replace( /\s+/g, ' ' )
		.trim();
}

/**
 * Returns the accessible name of an HTML fragment.
 *
 * @param {string} html HTML fragment.
 * @return {string} Accessible name.
 */
export function getFragmentName( html ) {
	return getAccessibleName( parse( html ) );
}

const describeLink = ( link ) => ( {
	name: getAccessibleName( link ),
	hasImage: !! link.querySelector( 'img' ),
} );

const linkCache = new WeakMap();

/**
 * Finds the links inside a block's rich text.
 *
 * @param {Object} block            Block to search.
 * @param {Object} block.attributes Block attributes.
 * @return {{ name: string, hasImage: boolean }[]} Links.
 */
export function getLinks( { attributes } ) {
	// The editor keeps the attributes object of unchanged blocks, so each
	// block is parsed once per change instead of once per rule and keystroke.
	let links = linkCache.get( attributes );

	if ( ! links ) {
		links = findLinks( attributes );
		linkCache.set( attributes, links );
	}

	return links;
}

function findLinks( attributes ) {
	const html = collectHtml( attributes ).filter( ( value ) =>
		value.includes( '<a' )
	);

	if ( ! html.length ) {
		return [];
	}

	return Array.from(
		parse( html.join( '<br>' ) ).querySelectorAll( 'a[href]' ),
		describeLink
	);
}

/**
 * Whether a link has no name and nothing the author could fix in place.
 * Links that hold an image are fixed by describing the image instead.
 *
 * @param {{ name: string, hasImage: boolean }} link Link.
 * @return {boolean} Whether the link can be removed.
 */
export const isRemovableLink = ( { name, hasImage } ) => ! name && ! hasImage;

/**
 * Unwraps links that screen readers cannot announce and that hold no image,
 * keeping their content.
 *
 * @param {Object} attributes Block attributes.
 * @return {Object} Attributes that changed, ready for `updateBlockAttributes`.
 */
export function removeEmptyLinks( attributes ) {
	const updated = mapHtml( attributes, ( html ) => {
		if ( ! html.includes( '<a' ) ) {
			return html;
		}

		const body = parse( html );
		const links = Array.from( body.querySelectorAll( 'a[href]' ) ).filter(
			( link ) => isRemovableLink( describeLink( link ) )
		);

		if ( ! links.length ) {
			return html;
		}

		links.forEach( ( link ) => link.replaceWith( ...link.childNodes ) );

		return body.innerHTML;
	} );

	return Object.fromEntries(
		Object.entries( updated ).filter(
			( [ key, value ] ) => value !== attributes[ key ]
		)
	);
}
