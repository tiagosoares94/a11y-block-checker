import { createRoot } from '@wordpress/element';

import SettingsForm from './settings-form';
import './settings.scss';

const container = document.getElementById( 'a11y-block-checker-settings' );

if ( container ) {
	createRoot( container ).render( <SettingsForm /> );
}
