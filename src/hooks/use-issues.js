import { store as blockEditorStore } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { useDeferredValue, useMemo } from '@wordpress/element';

import { checkBlocks, flattenBlocks } from '../engine';
import { getRules } from '../rules';
import { hasCustomColors } from '../rules/color-contrast';
import useCanvasStyles from './use-canvas-styles';

/**
 * Returns the blocks that belong to the post, leaving its template out.
 *
 * @param {import('@wordpress/data').select} select Data registry selector.
 * @return {Object[]} Block tree.
 */
function selectPostBlocks( select ) {
	const { getBlocks, getBlocksByName } = select( blockEditorStore );

	if ( select( editorStore ).getRenderingMode() === 'post-only' ) {
		return getBlocks();
	}

	// With the template visible, the post lives inside its Post Content block.
	// Without one, such as in classic themes, the post is still at the root.
	const [ postContentId ] = getBlocksByName( 'core/post-content' );

	return getBlocks( postContentId );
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
		() => checkBlocks( deferredBlocks, getRules(), { styles } ),
		[ deferredBlocks, styles ]
	);
}
