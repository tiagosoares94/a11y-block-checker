/**
 * @typedef {Object} Issue
 * @property {string}            ruleId   Rule identifier.
 * @property {'error'|'warning'} severity Issue severity.
 * @property {string}            message  Translated, user-facing message.
 * @property {string}            clientId Block the issue belongs to.
 * @property {string}            [fix]    Inline fix the sidebar offers, by name.
 */

/**
 * @typedef {Object} RuleContext
 * @property {Object[]} blocks   Every block in the document, in reading order.
 * @property {number}   index    Position of the current block in `blocks`.
 * @property {Object}   [styles] Rendered colors and font of blocks with custom
 *                               colors, by client ID. Only set in the editor.
 */

/**
 * @callback Rule
 * @param {Object}      block   Block to check.
 * @param {RuleContext} context Document context, for rules that compare blocks.
 * @return {Issue[]} Issues found in the block.
 */

/**
 * Flattens a block tree into reading order.
 *
 * @param {Object[]} blocks Block tree.
 * @return {Object[]} Every block, parents before their inner blocks.
 */
export function flattenBlocks( blocks ) {
	return blocks.flatMap( ( block ) => [
		block,
		...flattenBlocks( block.innerBlocks ?? [] ),
	] );
}

/**
 * Runs every rule against every block.
 *
 * @param {Object[]} blocks      Block tree.
 * @param {Rule[]}   rules       Rules to run.
 * @param {Object}   environment Extra context for the rules, such as `styles`.
 * @return {Issue[]} Issues, in reading order.
 */
export function checkBlocks( blocks, rules, environment = {} ) {
	const flatBlocks = flattenBlocks( blocks );

	return flatBlocks.flatMap( ( block, index ) =>
		rules.flatMap( ( rule ) => {
			try {
				return rule( block, {
					...environment,
					blocks: flatBlocks,
					index,
				} );
			} catch ( error ) {
				// A broken third-party rule must not take the editor down.
				// eslint-disable-next-line no-console
				console.error( 'A11y Block Checker: rule failed.', error );
				return [];
			}
		} )
	);
}
