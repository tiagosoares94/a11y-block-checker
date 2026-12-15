import { PanelBody } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { PluginSidebar, PluginSidebarMoreMenuItem } from '@wordpress/editor';
import { __, sprintf } from '@wordpress/i18n';

import { SIDEBAR_NAME } from '../constants';
import useFixFocus from '../hooks/use-fix-focus';
import { store } from '../store';
import IssueList from './issue-list';

function SidebarContent() {
	const issues = useSelect( ( select ) => select( store ).getIssues(), [] );
	const { containerRef, onFixed } = useFixFocus( issues );

	return (
		<div ref={ containerRef } tabIndex={ -1 }>
			<SidebarPanels issues={ issues } onFixed={ onFixed } />
		</div>
	);
}

function SidebarPanels( { issues, onFixed } ) {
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
					<IssueList issues={ errors } onFixed={ onFixed } />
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
					<IssueList issues={ warnings } onFixed={ onFixed } />
				</PanelBody>
			) }
		</>
	);
}

/**
 * Editor sidebar with the accessibility issues of the current post.
 */
export default function Sidebar() {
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
