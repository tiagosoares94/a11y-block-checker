import { store as editorStore } from '@wordpress/editor';

import { store } from '../store';

/**
 * Whether the site settings keep the current post from being published, because
 * it has accessibility errors.
 *
 * Posts already published or scheduled are never blocked, so a typo can be
 * fixed without fixing old content first. Neither is asking for a review.
 *
 * @param {import('@wordpress/data').select} select Data registry selector.
 * @return {boolean} Whether publishing is blocked.
 */
export function isPublishingBlocked( select ) {
	const {
		getCurrentPost,
		getEditorSettings,
		isCurrentPostPublished,
		isCurrentPostScheduled,
	} = select( editorStore );

	return (
		!! getEditorSettings().a11yBlockChecker?.blockPublishing &&
		!! getCurrentPost()._links?.[ 'wp:action-publish' ] &&
		! isCurrentPostPublished() &&
		! isCurrentPostScheduled() &&
		select( store )
			.getIssues()
			.some( ( { severity } ) => severity === 'error' )
	);
}
