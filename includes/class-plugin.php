<?php
/**
 * Main plugin class.
 *
 * @package Block_Translation
 */

declare(strict_types=1);

namespace Block_Translation;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Class Plugin
 */
class Plugin {

	/**
	 * Initialize hooks.
	 *
	 * @return void
	 */
	public function init(): void {
		( new Bindings_Source() )->register();
		( new Translatable_Attributes() )->register();
		add_action( 'enqueue_block_editor_assets', array( $this, 'enqueue_block_editor_assets' ) );
	}

	/**
	 * Enqueue block editor assets.
	 *
	 * @return void
	 */
	public function enqueue_block_editor_assets(): void {
		$asset_file = BLOCK_TRANSLATION_PLUGIN_DIR . 'build/index.asset.php';

		if ( ! file_exists( $asset_file ) ) {
			return;
		}

		$asset = require $asset_file;

		wp_enqueue_script(
			'block-translation-editor',
			BLOCK_TRANSLATION_PLUGIN_URL . 'build/index.js',
			$asset['dependencies'],
			$asset['version'],
			true
		);

		$languages = new Languages();

		wp_add_inline_script(
			'block-translation-editor',
			'window.blockTranslation = ' . wp_json_encode(
				array(
					'source'        => Bindings_Source::NAME,
					'defaultLocale' => $languages->get_default_locale(),
					'initialLocale' => $languages->get_initial_locale(),
					'locales'       => $languages->get_available_locales(),
					'blocks'        => ( new Translatable_Attributes() )->get_all(),
				)
			) . ';',
			'before'
		);
	}
}
