<?php
/**
 * Tests which language the editor starts in.
 *
 * @package Block_Translation\Tests
 */

declare(strict_types=1);

namespace Block_Translation\Tests\Integration;

use Block_Translation\Languages;

/**
 * Class Languages_Test
 */
class Languages_Test extends \WP_UnitTestCase {

	public function set_up(): void {
		parent::set_up();
		add_filter( 'get_available_languages', array( $this, 'filter_available_languages' ) );
		wp_set_current_user( self::factory()->user->create( array( 'role' => 'administrator' ) ) );
	}

	public function tear_down(): void {
		remove_filter( 'get_available_languages', array( $this, 'filter_available_languages' ) );
		parent::tear_down();
	}

	public function filter_available_languages(): array {
		return array( 'ja' );
	}

	public function test_initial_locale_is_the_site_language_by_default(): void {
		$this->assertSame( 'en_US', ( new Languages() )->get_initial_locale() );
	}

	public function test_initial_locale_follows_the_user_language(): void {
		update_user_meta( get_current_user_id(), 'locale', 'ja' );

		$this->assertSame( 'ja', ( new Languages() )->get_initial_locale() );
	}

	public function test_initial_locale_falls_back_when_the_user_language_is_not_available(): void {
		update_user_meta( get_current_user_id(), 'locale', 'fr_FR' );

		$this->assertSame( 'en_US', ( new Languages() )->get_initial_locale() );
	}

	public function test_available_locales_start_with_the_base_language(): void {
		$this->assertSame( array( 'en_US', 'ja' ), ( new Languages() )->get_available_locales() );

		update_option( 'WPLANG', 'ja' );

		$this->assertSame( array( 'ja', 'en_US' ), ( new Languages() )->get_available_locales() );
	}
}
