<?php
/**
 * Languages available for translation.
 *
 * @package Block_Translation
 */

declare(strict_types=1);

namespace Block_Translation;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Class Languages
 */
class Languages {

	/**
	 * Locale of the base language, whose text lives in the block markup.
	 *
	 * @return string
	 */
	public function get_default_locale(): string {
		if ( function_exists( 'bogo_get_default_locale' ) ) {
			return (string) bogo_get_default_locale();
		}

		$locale = get_option( 'WPLANG' );

		return $locale ? (string) $locale : 'en_US';
	}

	/**
	 * Available languages, the base language first.
	 *
	 * @return array<int, array{locale: string, name: string}>
	 */
	public function get_available_languages(): array {
		if ( function_exists( 'bogo_available_locales' ) ) {
			$locales = bogo_available_locales();
		} else {
			$locales = array_merge( array( 'en_US' ), get_available_languages() );
		}

		$default = $this->get_default_locale();
		$locales = array_values( array_unique( array_merge( array( $default ), $locales ) ) );

		return array_map(
			function ( string $locale ): array {
				$name = function_exists( 'bogo_get_language' ) ? bogo_get_language( $locale ) : null;

				return array(
					'locale' => $locale,
					'name'   => $name ? (string) $name : $locale,
				);
			},
			$locales
		);
	}
}
