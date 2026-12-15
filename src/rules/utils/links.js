// Deep enough for table cells: attributes.body[ row ].cells[ cell ].content.
const MAX_DEPTH = 6;

/**
 * Returns the HTML of every rich text value in a block's attributes,
 * including nested ones such as table cells.
 *
 * @param {unknown} value Attribute value.
 * @param {number}  depth Current nesting depth.
 * @return {string[]} HTML strings.
 */
function collectHtml( value, depth = 0 ) {
	if ( typeof value === 'string' ) {
		return [ value ];
	}

	// Rich text attributes are RichTextData objects, which convert to HTML.
	if ( typeof value?.toHTMLString === 'function' ) {
		return [ String( value ) ];
	}

	if ( depth >= MAX_DEPTH || ! value || typeof value !== 'object' ) {
		return [];
	}

	return Object.values( value ).flatMap( ( item ) =>
		collectHtml( item, depth + 1 )
	);
}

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
	const { body } = new window.DOMParser().parseFromString(
		html,
		'text/html'
	);

	return getAccessibleName( body );
}

/**
 * Finds the links inside a block's rich text.
 *
 * @param {Object} block            Block to search.
 * @param {Object} block.attributes Block attributes.
 * @return {{ name: string }[]} Links, with their accessible names.
 */
export function getLinks( { attributes } ) {
	const html = collectHtml( attributes ).filter( ( value ) =>
		value.includes( '<a' )
	);

	if ( ! html.length ) {
		return [];
	}

	const { body } = new window.DOMParser().parseFromString(
		html.join( '<br>' ),
		'text/html'
	);

	return Array.from( body.querySelectorAll( 'a[href]' ), ( link ) => ( {
		name: getAccessibleName( link ),
	} ) );
}
