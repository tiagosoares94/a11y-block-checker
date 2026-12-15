import { useDispatch } from '@wordpress/data';
import { useEffect } from '@wordpress/element';

import useIssues from '../hooks/use-issues';
import { store } from '../store';

/**
 * Checks the post while it is edited and stores the issues, so the sidebar
 * and the blocks can show them.
 */
export default function IssueTracker() {
	const issues = useIssues();
	const { setIssues } = useDispatch( store );

	useEffect( () => {
		setIssues( issues );
	}, [ issues, setIssues ] );

	return null;
}
