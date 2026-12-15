import { PanelBody } from '@wordpress/components';
import { store as coreStore } from '@wordpress/core-data';
import { useSelect } from '@wordpress/data';
import {
	PluginSidebar,
	PluginSidebarMoreMenuItem,
	store as editorStore,
} from '@wordpress/editor';
import { __, sprintf } from '@wordpress/i18n';

import useIssues from '../hooks/use-issues';
import IssueList from './issue-list';

const SIDEBAR_NAME = 'a11y-block-checker';

function SidebarContent() {
	const issues = useIssues();

	if ( ! issues.length ) {
		return (
			<PanelBody>
				<p>{ __( 'No issues found.', 'a11y-block-checker' ) }</p>
			</PanelBody>
		);
	}

	const errors = issues.filter( ( { severity } ) => severity === 'error' );
	const warnings = issues.filter( ( { severity } ) => severity !== 'error' );

	return (
		<>
			{ errors.length > 0 && (
				<PanelBody
					title={ sprintf(
						/* translators: %d: number of errors. */
						__( 'Errors (%d)', 'a11y-block-checker' ),
						errors.length
					) }
				>
					<IssueList issues={ errors } />
				</PanelBody>
			) }
			{ warnings.length > 0 && (
				<PanelBody
					title={ sprintf(
						/* translators: %d: number of warnings. */
						__( 'Warnings (%d)', 'a11y-block-checker' ),
						warnings.length
					) }
				>
					<IssueList issues={ warnings } />
				</PanelBody>
			) }
		</>
	);
}

/**
 * Editor sidebar with the accessibility issues of the current post.
 */
export default function Sidebar() {
	// Templates, navigation menus and the like are not pages of their own.
	const isViewable = useSelect( ( select ) => {
		const postType = select( editorStore ).getCurrentPostType();
		return !! select( coreStore ).getPostType( postType )?.viewable;
	}, [] );

	if ( ! isViewable ) {
		return null;
	}

	const title = __( 'Accessibility', 'a11y-block-checker' );

	return (
		<>
			<PluginSidebarMoreMenuItem
				target={ SIDEBAR_NAME }
				icon="universal-access-alt"
			>
				{ title }
			</PluginSidebarMoreMenuItem>
			<PluginSidebar
				name={ SIDEBAR_NAME }
				title={ title }
				icon="universal-access-alt"
			>
				<SidebarContent />
			</PluginSidebar>
		</>
	);
}
