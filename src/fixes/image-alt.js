import { store as blockEditorStore } from '@wordpress/block-editor';
import { Button, TextareaControl } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * Lets the author describe an image, or mark it as decorative, from the sidebar.
 *
 * @param {Object}                    props
 * @param {string}                    props.clientId Image block.
 * @param {(message: string) => void} props.onFixed  Called with an announcement once fixed.
 */
export default function ImageAltFix( { clientId, onFixed } ) {
	const url = useSelect(
		( select ) =>
			select( blockEditorStore ).getBlockAttributes( clientId )?.url,
		[ clientId ]
	);
	const { updateBlockAttributes } = useDispatch( blockEditorStore );

	// Kept locally: saving each keystroke would fix the issue and remove
	// this field while the author is still typing.
	const [ alt, setAlt ] = useState( '' );

	const save = ( event ) => {
		event.preventDefault();

		if ( ! alt.trim() ) {
			return;
		}

		updateBlockAttributes( clientId, {
			alt: alt.trim(),
			isDecorative: undefined,
		} );
		onFixed( __( 'Alternative text added.', 'a11y-block-checker' ) );
	};

	const markAsDecorative = () => {
		updateBlockAttributes( clientId, { alt: '', isDecorative: true } );
		onFixed( __( 'Image marked as decorative.', 'a11y-block-checker' ) );
	};

	return (
		<form className="a11y-block-checker-fix" onSubmit={ save }>
			{ url && (
				<img
					className="a11y-block-checker-fix__preview"
					src={ url }
					alt=""
				/>
			) }
			<TextareaControl
				__nextHasNoMarginBottom
				label={ __( 'Alternative text', 'a11y-block-checker' ) }
				help={ __(
					'Describe what the image shows and why it matters here.',
					'a11y-block-checker'
				) }
				value={ alt }
				onChange={ setAlt }
				onKeyDown={ ( event ) => {
					// Enter saves, as in core; Shift+Enter adds a line break.
					if ( event.key === 'Enter' && ! event.shiftKey ) {
						save( event );
					}
				} }
				rows={ 2 }
			/>
			<div className="a11y-block-checker-fix__actions">
				<Button
					__next40pxDefaultSize
					variant="primary"
					type="submit"
					accessibleWhenDisabled
					disabled={ ! alt.trim() }
				>
					{ __( 'Save', 'a11y-block-checker' ) }
				</Button>
				<Button
					__next40pxDefaultSize
					variant="secondary"
					onClick={ markAsDecorative }
				>
					{ __( 'Mark as decorative', 'a11y-block-checker' ) }
				</Button>
			</div>
		</form>
	);
}
