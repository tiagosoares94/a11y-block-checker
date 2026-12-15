import { registerPlugin } from '@wordpress/plugins';

import './store';
import './block-indicators';
import Plugin from './components/plugin';
import { PLUGIN_NAME } from './constants';
import './editor.scss';

registerPlugin( PLUGIN_NAME, { render: Plugin } );
