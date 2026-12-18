import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';

import IssueTracker from './issue-tracker';
import PrePublishPanel from './pre-publish-panel';
import PublishLock from './publish-lock';
import Sidebar from './sidebar';

/**
 * Root of the plugin in the editor.
 */
export default function Plugin() {
	// Templates, navigation menus and the like are not pages of their own.
	const isViewable = useSelect( ( select ) => {
		const postType = select( editorStore ).getCurrentPostType();
		return !! select( coreStore ).getPostType( postType )?.viewable;
	}, [] );

	if ( ! isViewable ) {
		return null;
	}

	return (
		<>
			<IssueTracker />
			<Sidebar />
			<PrePublishPanel />
			<PublishLock />
		</>
	);
}
