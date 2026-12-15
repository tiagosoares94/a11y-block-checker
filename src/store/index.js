import { createReduxStore, createSelector, register } from '@wordpress/data';

export const STORE_NAME = 'a11y-block-checker';

const NO_ISSUES = [];

/**
 * @typedef {import('../engine').Issue} Issue
 */

function reducer( state = { issues: NO_ISSUES }, action ) {
	if ( action.type === 'SET_ISSUES' ) {
		return { ...state, issues: action.issues };
	}

	return state;
}

const actions = {
	/**
	 * Stores the issues of the current post.
	 *
	 * @param {Issue[]} issues Issues, in reading order.
	 * @return {Object} Action.
	 */
	setIssues: ( issues ) => ( { type: 'SET_ISSUES', issues } ),
};

const getIssuesByBlock = createSelector(
	( state ) =>
		state.issues.reduce( ( byBlock, issue ) => {
			( byBlock[ issue.clientId ] ??= [] ).push( issue );
			return byBlock;
		}, {} ),
	( state ) => [ state.issues ]
);

const selectors = {
	/**
	 * Returns the issues of the current post.
	 *
	 * @param {Object} state Store state.
	 * @return {Issue[]} Issues, in reading order.
	 */
	getIssues: ( state ) => state.issues,

	/**
	 * Returns the issues of one block.
	 *
	 * @param {Object} state    Store state.
	 * @param {string} clientId Block client ID.
	 * @return {Issue[]} Issues of the block.
	 */
	getBlockIssues: ( state, clientId ) =>
		getIssuesByBlock( state )[ clientId ] ?? NO_ISSUES,
};

/**
 * Store with the issues of the current post, kept up to date while editing.
 * Other plugins can read it with `select( 'a11y-block-checker' )`.
 */
export const store = createReduxStore( STORE_NAME, {
	reducer,
	actions,
	selectors,
} );

register( store );
