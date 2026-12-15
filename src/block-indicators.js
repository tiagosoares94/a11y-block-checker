import { BlockControls } from '@wordpress/block-editor';
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useDispatch, useSelect } from '@wordpress/data';
import { addFilter } from '@wordpress/hooks';
import { _n, sprintf } from '@wordpress/i18n';

import { SIDEBAR_ID } from './constants';
import { store } from './store';

const useIsSidebarOpen = () =>
	useSelect(
		( select ) =>
			select( 'core/interface' ).getActiveComplementaryArea( 'core' ) ===
			SIDEBAR_ID,
		[]
	);

/**
 * Outlines blocks with issues while the sidebar is open, so the post can be
 * reviewed without getting in the way of writing.
 */
const withIssueOutline = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) => {
		const severity = useSelect(
			( select ) => {
				const issues = select( store ).getBlockIssues( props.clientId );

				if ( ! issues.length ) {
					return null;
				}

				return issues.some( ( issue ) => issue.severity === 'error' )
					? 'error'
					: 'warning';
			},
			[ props.clientId ]
		);
		const isSidebarOpen = useIsSidebarOpen();

		if ( ! severity || ! isSidebarOpen ) {
			return <BlockListBlock { ...props } />;
		}

		return (
			<BlockListBlock
				{ ...props }
				className={ [
					props.className,
					`a11y-block-checker-has-${ severity }`,
				]
					.filter( Boolean )
					.join( ' ' ) }
			/>
		);
	},
	'withIssueOutline'
);

function IssueToolbarButton( { clientId } ) {
	const count = useSelect(
		( select ) => select( store ).getBlockIssues( clientId ).length,
		[ clientId ]
	);
	const isSidebarOpen = useIsSidebarOpen();
	const { enableComplementaryArea } = useDispatch( 'core/interface' );

	if ( ! count ) {
		return null;
	}

	return (
		<BlockControls group="other">
			<ToolbarGroup>
				<ToolbarButton
					icon="universal-access-alt"
					label={ sprintf(
						/* translators: %d: number of accessibility issues. */
						_n(
							'%d accessibility issue',
							'%d accessibility issues',
							count,
							'a11y-block-checker'
						),
						count
					) }
					isPressed={ isSidebarOpen }
					onClick={ () =>
						enableComplementaryArea( 'core', SIDEBAR_ID )
					}
				/>
			</ToolbarGroup>
		</BlockControls>
	);
}

/**
 * Adds a toolbar button to selected blocks with issues, which opens the
 * sidebar.
 */
const withIssueToolbarButton = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => (
		<>
			<BlockEdit { ...props } />
			{ props.isSelected && (
				<IssueToolbarButton clientId={ props.clientId } />
			) }
		</>
	),
	'withIssueToolbarButton'
);

addFilter(
	'editor.BlockListBlock',
	'a11y-block-checker/issue-outline',
	withIssueOutline
);

addFilter(
	'editor.BlockEdit',
	'a11y-block-checker/issue-toolbar-button',
	withIssueToolbarButton
);
