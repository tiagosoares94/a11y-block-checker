import { useDispatch, useRegistry, useSelect } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { useEffect } from '@wordpress/element';
import { addFilter, removeFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';
import { store as noticesStore } from '@wordpress/notices';

import { PLUGIN_NAME } from '../constants';
import { isPublishingBlocked } from '../utils/publishing';

const PUBLISHED_STATUSES = [ 'publish', 'private', 'future' ];

/**
 * Keeps posts with errors from being published, when the site asks for it.
 */
export default function PublishLock() {
	const registry = useRegistry();
	const { lockPostSaving, unlockPostSaving } = useDispatch( editorStore );

	// The lock also stops drafts from being saved, so it only applies while
	// the publish panel is open.
	const isLocked = useSelect(
		( select ) =>
			select( editorStore ).isPublishSidebarOpened() &&
			isPublishingBlocked( select ),
		[]
	);

	useEffect( () => {
		if ( ! isLocked ) {
			return;
		}

		lockPostSaving( PLUGIN_NAME );

		return () => {
			unlockPostSaving( PLUGIN_NAME );
		};
	}, [ isLocked, lockPostSaving, unlockPostSaving ] );

	// Posts can also be published without the panel: when pre-publish checks
	// are turned off, or by changing the status in the post settings.
	useEffect( () => {
		const stopPublishing = ( edits, options ) => {
			if (
				options?.isAutosave ||
				! PUBLISHED_STATUSES.includes( edits.status ) ||
				! isPublishingBlocked( registry.select )
			) {
				return edits;
			}

			const { getCurrentPost } = registry.select( editorStore );
			const { editPost, openPublishSidebar } =
				registry.dispatch( editorStore );

			// Otherwise the next draft save would try to publish again.
			editPost(
				{ status: getCurrentPost().status },
				{ undoIgnore: true }
			);
			openPublishSidebar();

			// Uses the ID of the core save notice, so the next save replaces it.
			registry
				.dispatch( noticesStore )
				.createErrorNotice(
					__(
						'Fix the accessibility errors to publish. You can still save a draft.',
						'a11y-block-checker'
					),
					{ id: 'editor-save' }
				);

			// Core shows no notice of its own for this code. Any other would
			// replace the one above with "try publishing again".
			throw Object.assign( new Error( 'Publishing blocked.' ), {
				code: 'rest_autosave_no_changes',
			} );
		};

		const namespace = `${ PLUGIN_NAME }/publish-lock`;
		addFilter( 'editor.preSavePost', namespace, stopPublishing );

		return () => {
			removeFilter( 'editor.preSavePost', namespace );
		};
	}, [ registry ] );

	return null;
}
