import { registerPlugin } from '@wordpress/plugins';

import Sidebar from './components/sidebar';
import './editor.scss';

registerPlugin( 'a11y-block-checker', { render: Sidebar } );
