import { PanelBody } from '@wordpress/components';
import { store as coreStore } from '@wordpress/core-data';
import { speak } from '@wordpress/a11y';
import { useSelect } from '@wordpress/data';
import {
	PluginSidebar,
	PluginSidebarMoreMenuItem,
	store as editorStore,
} from '@wordpress/editor';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

import { SIDEBAR_NAME } from '../constants';
import { store } from '../store';
import IssueList from './issue-list';
import IssueTracker from './issue-tracker';

function SidebarContent() {
	const issues = useSelect( ( select ) => select( store ).getIssues(), [] );
	const containerRef = useRef();
	const [ isFocusPending, setIsFocusPending ] = useState( false );

	// A fixed issue leaves the list, taking the focused control with it.
	// Move focus to the next issue, or to the sidebar if none is left.
	useEffect( () => {
		const container = containerRef.current;

		if ( ! isFocusPending || ! container ) {
			return;
		}

		const { activeElement, body } = container.ownerDocument;

		// The list refreshes a moment after the fix: wait until it does.
		if ( container.contains( activeElement ) ) {
			return;
		}

		// Only take focus back if it was lost, not moved elsewhere on purpose.
		if ( activeElement === body ) {
			(
				container.querySelector( '.a11y-block-checker-issue' ) ??
				container
			).focus();
		}

		setIsFocusPending( false );
	}, [ issues, isFocusPending ] );

	const onFixed = useCallback( ( message ) => {
		speak( message );
		setIsFocusPending( true );
	}, [] );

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
			<IssueTracker />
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
