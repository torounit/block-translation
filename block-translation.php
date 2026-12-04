<?php
/**
 * Plugin Name:       Block Translation
 * Description:       Translates block theme strings per language with a Block Bindings source.
 * Version:           0.1.0
 * Requires at least: 6.7
 * Requires PHP:      8.2
 * Author:            Toro_Unit
 * Author URI:        https://torounit.com
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       block-translation
 *
 * @package Block_Translation
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'BLOCK_TRANSLATION_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'BLOCK_TRANSLATION_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

require_once BLOCK_TRANSLATION_PLUGIN_DIR . 'includes/class-languages.php';
require_once BLOCK_TRANSLATION_PLUGIN_DIR . 'includes/class-bindings-source.php';
require_once BLOCK_TRANSLATION_PLUGIN_DIR . 'includes/class-translatable-attributes.php';
require_once BLOCK_TRANSLATION_PLUGIN_DIR . 'includes/class-plugin.php';

add_action(
	'plugins_loaded',
	function (): void {
		( new Block_Translation\Plugin() )->init();
	}
);
