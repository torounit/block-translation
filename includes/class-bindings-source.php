<?php
/**
 * Block Bindings source that holds translations in the block markup.
 *
 * @package Block_Translation
 */

declare(strict_types=1);

namespace Block_Translation;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Class Bindings_Source
 */
class Bindings_Source {

	/**
	 * Source name. Kept as written in the spec for now.
	 */
	public const NAME = 'mytheme/i18n';

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function register(): void {
		add_action( 'init', array( $this, 'register_source' ) );
	}

	/**
	 * Register the bindings source.
	 *
	 * @return void
	 */
	public function register_source(): void {
		register_block_bindings_source(
			self::NAME,
			array(
				'label'              => __( 'Translations', 'block-translation' ),
				'get_value_callback' => array( $this, 'get_value' ),
			)
		);
	}

	/**
	 * Return the translation for the current locale.
	 *
	 * Returns null when there is none, so the markup of the base language is kept.
	 *
	 * @param array $source_args Binding args. `values` maps a locale to a translation.
	 * @return string|int|null
	 */
	public function get_value( array $source_args ): string|int|null {
		$values = $source_args['values'] ?? null;

		if ( ! is_array( $values ) ) {
			return null;
		}

		$value = $values[ determine_locale() ] ?? null;

		return is_string( $value ) || is_int( $value ) ? $value : null;
	}
}
