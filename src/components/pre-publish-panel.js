import { Notice } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { PluginPrePublishPanel } from '@wordpress/editor';
import { __, _n, sprintf } from '@wordpress/i18n';

import useFixFocus from '../hooks/use-fix-focus';
import { store } from '../store';
import { isPublishingBlocked } from '../utils/publishing';
import IssueList from './issue-list';

/**
 * Builds the panel title, which shows the counts while the panel is closed.
 *
 * @param {number} errors   Number of errors.
 * @param {number} warnings Number of warnings.
 * @return {string} Title.
 */
function getTitle( errors, warnings ) {
	const counts = [
		errors &&
			sprintf(
				/* translators: %d: number of errors. */
				_n( '%d error', '%d errors', errors, 'a11y-block-checker' ),
				errors
			),
		warnings &&
			sprintf(
				/* translators: %d: number of warnings. */
				_n(
					'%d warning',
					'%d warnings',
					warnings,
					'a11y-block-checker'
				),
				warnings
			),
	].filter( Boolean );

	if ( ! counts.length ) {
		return __( 'Accessibility', 'a11y-block-checker' );
	}

	const summary =
		counts.length === 2
			? sprintf(
					/* translators: 1: number of errors, 2: number of warnings. */
					__( '%1$s, %2$s', 'a11y-block-checker' ),
					...counts
				)
			: counts[ 0 ];

	return sprintf(
		/* translators: %s: issue counts, such as "1 error, 2 warnings". */
		__( 'Accessibility: %s', 'a11y-block-checker' ),
		summary
	);
}

/**
 * Lists the accessibility issues in the panel shown before publishing.
 */
export default function PrePublishPanel() {
	const issues = useSelect( ( select ) => select( store ).getIssues(), [] );
	const isBlocked = useSelect( isPublishingBlocked, [] );
	const { containerRef, onFixed } = useFixFocus( issues );

	const errors = issues.filter( ( { severity } ) => severity === 'error' );
	const warnings = issues.filter( ( { severity } ) => severity !== 'error' );

	return (
		<PluginPrePublishPanel
			title={ getTitle( errors.length, warnings.length ) }
			icon="universal-access-alt"
			// Errors keep people from using the post: show them right away.
			initialOpen={ errors.length > 0 }
		>
			<div
				ref={ containerRef }
				tabIndex={ -1 }
				className="a11y-block-checker-pre-publish"
			>
				{ isBlocked && (
					<Notice status="error" isDismissible={ false }>
						{ __(
							'Fix the accessibility errors to publish. You can still save a draft.',
							'a11y-block-checker'
						) }
					</Notice>
				) }
				{ ! issues.length && (
					<p>
						{ __(
							'No accessibility issues found.',
							'a11y-block-checker'
						) }
					</p>
				) }
				{ errors.length > 0 && (
					<>
						<h3>{ __( 'Errors', 'a11y-block-checker' ) }</h3>
						<IssueList issues={ errors } onFixed={ onFixed } />
					</>
				) }
				{ warnings.length > 0 && (
					<>
						<h3>{ __( 'Warnings', 'a11y-block-checker' ) }</h3>
						<IssueList issues={ warnings } onFixed={ onFixed } />
					</>
				) }
			</div>
		</PluginPrePublishPanel>
	);
}
