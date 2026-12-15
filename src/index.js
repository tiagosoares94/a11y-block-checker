import { registerPlugin } from '@wordpress/plugins';

import './store';
import './block-indicators';
import Sidebar from './components/sidebar';
import { PLUGIN_NAME } from './constants';
import './editor.scss';

registerPlugin( PLUGIN_NAME, { render: Sidebar } );
