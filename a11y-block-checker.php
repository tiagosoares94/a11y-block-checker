<?php
/**
 * Plugin Name:       A11y Block Checker
 * Description:       Real-time accessibility feedback inside the block editor.
 * Version:           1.0.0
 * Requires at least: 7.1
 * Requires PHP:      7.4
 * Author:            Tiago Soares
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       a11y-block-checker
 * Domain Path:       /languages
 *
 * @package A11yBlockChecker
 */

namespace A11yBlockChecker;

defined( 'ABSPATH' ) || exit;

const PLUGIN_FILE = __FILE__;

require_once __DIR__ . '/includes/class-assets.php';
require_once __DIR__ . '/includes/class-settings.php';
require_once __DIR__ . '/includes/class-settings-page.php';

( new Assets() )->register();
( new Settings() )->register();
( new Settings_Page() )->register();
