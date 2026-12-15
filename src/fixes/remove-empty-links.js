import { store as blockEditorStore } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import { useDispatch, useRegistry } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

import { removeEmptyLinks } from '../rules/utils/links';

/**
 * Removes the empty links of a block, keeping any content they hold.
 *
 * @param {Object}                    props
 * @param {string}                    props.clientId Block with empty links.
 * @param {(message: string) => void} props.onFixed  Called with an announcement once fixed.
 */
export default function RemoveEmptyLinksFix( { clientId, onFixed } ) {
	const registry = useRegistry();
	const { updateBlockAttributes } = useDispatch( blockEditorStore );

	const remove = () => {
		// Read on click, so the latest content is used.
		const attributes = registry
			.select( blockEditorStore )
			.getBlockAttributes( clientId );

		updateBlockAttributes( clientId, removeEmptyLinks( attributes ) );
		onFixed( __( 'Empty links removed.', 'a11y-block-checker' ) );
	};

	return (
		<div className="a11y-block-checker-fix">
			<div className="a11y-block-checker-fix__actions">
				<Button
					__next40pxDefaultSize
					variant="secondary"
					onClick={ remove }
				>
					{ __( 'Remove empty links', 'a11y-block-checker' ) }
				</Button>
			</div>
		</div>
	);
}
