import {
	BlockIcon,
	store as blockEditorStore,
	useBlockDisplayInformation,
} from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';

function IssueItem( { issue } ) {
	const { selectBlock } = useDispatch( blockEditorStore );
	const block = useBlockDisplayInformation( issue.clientId );

	return (
		<li>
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
		</li>
	);
}

/**
 * List of issues. Choosing one selects its block in the editor.
 *
 * @param {Object}                      props
 * @param {import('../engine').Issue[]} props.issues Issues to list.
 */
export default function IssueList( { issues } ) {
	return (
		<ul className="a11y-block-checker-issues">
			{ issues.map( ( issue, index ) => (
				<IssueItem
					key={ `${ issue.clientId }-${ issue.ruleId }-${ index }` }
					issue={ issue }
				/>
			) ) }
		</ul>
	);
}
