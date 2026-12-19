import { Button, Notice, Spinner, ToggleControl } from '@wordpress/components';
import { useEntityRecord } from '@wordpress/core-data';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

const OPTION = 'a11y_block_checker_settings';

/**
 * Settings form, saved through the site settings REST endpoint.
 */
export default function SettingsForm() {
	const { editedRecord, edit, save, hasEdits, hasResolved } = useEntityRecord(
		'root',
		'site'
	);
	const [ isSaving, setIsSaving ] = useState( false );
	const [ notice, setNotice ] = useState( null );

	if ( ! hasResolved ) {
		return <Spinner />;
	}

	const settings = editedRecord?.[ OPTION ];

	if ( ! settings ) {
		return (
			<Notice status="error" isDismissible={ false }>
				{ __(
					'The settings could not be loaded. Reload the page to try again.',
					'a11y-block-checker'
				) }
			</Notice>
		);
	}

	const onSubmit = async ( event ) => {
		event.preventDefault();

		if ( ! hasEdits || isSaving ) {
			return;
		}

		setNotice( null );
		setIsSaving( true );

		try {
			await save( { throwOnError: true } );
			setNotice( {
				status: 'success',
				message: __( 'Settings saved.', 'a11y-block-checker' ),
			} );
		} catch {
			setNotice( {
				status: 'error',
				message: __(
					'The settings could not be saved. Try again.',
					'a11y-block-checker'
				),
			} );
		}

		setIsSaving( false );
	};

	return (
		<form className="a11y-block-checker-settings" onSubmit={ onSubmit }>
			{ notice && (
				<Notice
					status={ notice.status }
					onRemove={ () => setNotice( null ) }
				>
					{ notice.message }
				</Notice>
			) }
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __(
					'Block publishing when there are errors',
					'a11y-block-checker'
				) }
				help={ __(
					'Posts with accessibility errors cannot be published from the editor. Warnings never block, and neither do drafts or updates to published posts.',
					'a11y-block-checker'
				) }
				checked={ settings.block_publishing }
				onChange={ ( value ) =>
					edit( {
						[ OPTION ]: { ...settings, block_publishing: value },
					} )
				}
			/>
			<Button
				__next40pxDefaultSize
				variant="primary"
				type="submit"
				accessibleWhenDisabled
				disabled={ ! hasEdits || isSaving }
				isBusy={ isSaving }
			>
				{ __( 'Save settings', 'a11y-block-checker' ) }
			</Button>
		</form>
	);
}
