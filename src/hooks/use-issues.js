import { store as blockEditorStore } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { useDeferredValue, useMemo } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

import { checkBlocks, flattenBlocks } from '../engine';
import { getRules } from '../rules';
import { hasCustomColors } from '../rules/color-contrast';
import useCanvasStyles from './use-canvas-styles';

const SYNCED_PATTERN = 'core/block';

// Resolved trees are cached by the objects they come from, so an unchanged
// post keeps returning the same tree and does not trigger a new check.
const blockCache = new WeakMap();
const listCache = new WeakMap();

/**
 * Returns a block tree that includes inner blocks kept outside the main
 * tree, such as the content of synced patterns.
 *
 * @param {Object[]}                    blocks         Blocks.
 * @param {(block: Object) => Object[]} getInnerBlocks Returns the inner blocks of a block.
 * @return {Object[]} Blocks, with the same identity when nothing changed.
 */
function resolveTree( blocks, getInnerBlocks ) {
	const resolved = blocks.map( ( block ) =>
		resolveBlock( block, getInnerBlocks )
	);

	if ( resolved.every( ( block, index ) => block === blocks[ index ] ) ) {
		return blocks;
	}

	const cached = listCache.get( blocks );

	if (
		cached?.length === resolved.length &&
		cached.every( ( block, index ) => block === resolved[ index ] )
	) {
		return cached;
	}

	listCache.set( blocks, resolved );

	return resolved;
}

function resolveBlock( block, getInnerBlocks ) {
	const innerBlocks = resolveTree( getInnerBlocks( block ), getInnerBlocks );

	if ( innerBlocks === block.innerBlocks ) {
		return block;
	}

	const cached = blockCache.get( block );

	if ( cached?.innerBlocks === innerBlocks ) {
		return cached;
	}

	const resolved = { ...block, innerBlocks };
	blockCache.set( block, resolved );

	return resolved;
}

/**
 * Returns the blocks that belong to the post, leaving its template out.
 *
 * @param {import('@wordpress/data').select} select Data registry selector.
 * @return {Object[]} Block tree.
 */
function selectPostBlocks( select ) {
	const { areInnerBlocksControlled, getBlocks, getBlocksByName } =
		select( blockEditorStore );

	// Synced patterns keep their content outside the main tree.
	const getInnerBlocks = ( block ) =>
		areInnerBlocksControlled( block.clientId )
			? getBlocks( block.clientId )
			: block.innerBlocks;

	if ( select( editorStore ).getRenderingMode() === 'post-only' ) {
		return resolveTree( getBlocks(), getInnerBlocks );
	}

	// With the template visible, the post lives inside its Post Content block.
	// Without one, such as in classic themes, the post is still at the root.
	const [ postContentId ] = getBlocksByName( 'core/post-content' );

	return resolveTree( getBlocks( postContentId ), getInnerBlocks );
}

/**
 * Maps each block inside a synced pattern to the pattern block in the post.
 *
 * @param {Object[]} blocks Block tree.
 * @return {Map<string, string>} Pattern client IDs, by inner block client ID.
 */
function getPatternOwners( blocks ) {
	const owners = new Map();

	const visit = ( block, owner ) => {
		block.innerBlocks?.forEach( ( inner ) => {
			// Nested patterns are edited from the outermost one.
			const innerOwner =
				owner ??
				( block.name === SYNCED_PATTERN ? block.clientId : null );

			if ( innerOwner ) {
				owners.set( inner.clientId, innerOwner );
			}

			visit( inner, innerOwner );
		} );
	};

	blocks.forEach( ( block ) => visit( block, null ) );

	return owners;
}

/**
 * Moves issues found inside synced patterns to the pattern block in the post.
 *
 * Their content cannot be edited from the post, so they get no inline fix and
 * point to the original pattern instead.
 *
 * @param {import('../engine').Issue[]} issues Issues.
 * @param {Object[]}                    blocks Block tree.
 * @return {import('../engine').Issue[]} Issues.
 */
function moveIssuesToPatterns( issues, blocks ) {
	const owners = getPatternOwners( blocks );

	if ( ! owners.size ) {
		return issues;
	}

	return issues.map( ( issue ) => {
		const owner = owners.get( issue.clientId );

		if ( ! owner ) {
			return issue;
		}

		const { fix, ...rest } = issue;

		return {
			...rest,
			clientId: owner,
			message: sprintf(
				/* translators: %s: issue message. */
				__(
					'%s This is inside a synced pattern: edit the original pattern to fix it.',
					'a11y-block-checker'
				),
				issue.message
			),
		};
	} );
}

/**
 * Checks the post and keeps the result up to date while it is edited.
 *
 * @return {import('../engine').Issue[]} Issues, in reading order.
 */
export default function useIssues() {
	const blocks = useSelect( selectPostBlocks, [] );

	// Typing takes priority over refreshing the issues.
	const deferredBlocks = useDeferredValue( blocks );

	// Only blocks with custom colors need their rendered styles.
	const colorBlocks = useMemo(
		() => flattenBlocks( deferredBlocks ).filter( hasCustomColors ),
		[ deferredBlocks ]
	);
	const styles = useCanvasStyles( colorBlocks );

	return useMemo(
		() =>
			moveIssuesToPatterns(
				checkBlocks( deferredBlocks, getRules(), { styles } ),
				deferredBlocks
			),
		[ deferredBlocks, styles ]
	);
}
