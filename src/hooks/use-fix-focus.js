import { speak } from '@wordpress/a11y';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';

/**
 * Keeps focus in an issue list when an inline fix removes the focused control.
 *
 * A fixed issue leaves the list, taking the focused control with it. Focus then
 * moves to the next issue, or to the container if none is left.
 *
 * @param {import('../engine').Issue[]} issues Issues shown in the container.
 * @return {{ containerRef: Object, onFixed: (message: string) => void }}
 *         Ref for the container, and the callback for inline fixes.
 */
export default function useFixFocus( issues ) {
	const containerRef = useRef();
	const [ isFocusPending, setIsFocusPending ] = useState( false );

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

	return { containerRef, onFixed };
}
