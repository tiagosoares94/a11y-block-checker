import {
	BlockIcon,
	store as blockEditorStore,
	useBlockDisplayInformation,
} from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';

import fixes from '../fixes';

function IssueItem( { issue, onFixed } ) {
	const { selectBlock } = useDispatch( blockEditorStore );
	const block = useBlockDisplayInformation( issue.clientId );
	const Fix = issue.fix && fixes[ issue.fix ];

	return (
		<li className="a11y-block-checker-issues__item">
			<Button
				className="a11y-block-checker-issue"
				onClick={ () => selectBlock( issue.clientId ) }
			>
				<BlockIcon icon={ block?.icon } />
				<span>
					<strong className="a11y-block-checker-issue__block">
						{ block?.name || block?.title }
					</strong>{ ' ' }
					{ issue.message }
				</span>
			</Button>
			{ Fix && <Fix clientId={ issue.clientId } onFixed={ onFixed } /> }
		</li>
	);
}

/**
 * List of issues. Choosing one selects its block in the editor.
 *
 * @param {Object}                      props
 * @param {import('../engine').Issue[]} props.issues  Issues to list.
 * @param {(message: string) => void}   props.onFixed Called when an inline fix is applied.
 */
export default function IssueList( { issues, onFixed } ) {
	return (
		<ul className="a11y-block-checker-issues">
			{ issues.map( ( issue, index ) => (
				<IssueItem
					key={ `${ issue.clientId }-${ issue.ruleId }-${ index }` }
					issue={ issue }
					onFixed={ onFixed }
				/>
			) ) }
		</ul>
	);
}
