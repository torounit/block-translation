<?php
/**
 * Languages available for translation.
 *
 * Uses core APIs only. Bogo extends them (its admin language switcher updates the
 * locale of the user, its front end filters `locale`), so nothing of Bogo is called.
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
	 * Locale of the base language, whose text lives in the block markup: the site language.
	 *
	 * Read from the option, as `get_locale()` is filtered per request.
	 *
	 * @return string
	 */
	public function get_default_locale(): string {
		$locale = get_option( 'WPLANG' );

		return $locale ? (string) $locale : 'en_US';
	}

	/**
	 * Locale to start editing in: the language of the current user.
	 *
	 * Falls back to the base language when that language is not available for translation.
	 *
	 * @return string
	 */
	public function get_initial_locale(): string {
		$locale = get_user_locale();

		return in_array( $locale, $this->get_available_locales(), true ) ? $locale : $this->get_default_locale();
	}

	/**
	 * Available locales, the base language first: the installed languages and en_US.
	 *
	 * @return string[]
	 */
	public function get_available_locales(): array {
		$locales = array_merge( array( $this->get_default_locale(), 'en_US' ), get_available_languages() );

		return array_values( array_unique( $locales ) );
	}
}
