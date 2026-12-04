<?php
/**
 * Tests how bound blocks render on the front end.
 *
 * @package Block_Translation\Tests
 */

declare(strict_types=1);

namespace Block_Translation\Tests\Integration;

/**
 * Class Bindings_Source_Test
 */
class Bindings_Source_Test extends \WP_UnitTestCase {

	private string $locale = 'ja';

	public function set_up(): void {
		parent::set_up();
		add_filter( 'pre_determine_locale', array( $this, 'filter_locale' ) );
	}

	public function tear_down(): void {
		remove_filter( 'pre_determine_locale', array( $this, 'filter_locale' ) );
		parent::tear_down();
	}

	public function filter_locale(): string {
		return $this->locale;
	}

	private function render( string $markup, string $locale ): string {
		$this->locale = $locale;
		return trim( do_blocks( $markup ) );
	}

	public function test_base_language_keeps_the_markup(): void {
		$markup = '<!-- wp:heading {"metadata":{"bindings":{"content":{"source":"mytheme/i18n","args":{"values":{"en_US":"Hello"}}}}}} -->
<h2 class="wp-block-heading">こんにちは</h2>
<!-- /wp:heading -->';

		$this->assertSame( '<h2 class="wp-block-heading">こんにちは</h2>', $this->render( $markup, 'ja' ) );
	}

	public function test_other_language_replaces_the_text(): void {
		$markup = '<!-- wp:heading {"metadata":{"bindings":{"content":{"source":"mytheme/i18n","args":{"values":{"en_US":"Hello"}}}}}} -->
<h2 class="wp-block-heading">こんにちは</h2>
<!-- /wp:heading -->';

		$this->assertSame( '<h2 class="wp-block-heading">Hello</h2>', $this->render( $markup, 'en_US' ) );
	}

	public function test_missing_translation_keeps_the_markup(): void {
		$markup = '<!-- wp:heading {"metadata":{"bindings":{"content":{"source":"mytheme/i18n","args":{"values":{"en_US":"Hello"}}}}}} -->
<h2 class="wp-block-heading">こんにちは</h2>
<!-- /wp:heading -->';

		$this->assertSame( '<h2 class="wp-block-heading">こんにちは</h2>', $this->render( $markup, 'fr_FR' ) );
	}

	public function test_binding_without_args_keeps_the_markup(): void {
		$markup = '<!-- wp:paragraph {"metadata":{"bindings":{"content":{"source":"mytheme/i18n"}}}} -->
<p>訳なし</p>
<!-- /wp:paragraph -->';

		$this->assertStringContainsString( '>訳なし</p>', $this->render( $markup, 'en_US' ) );
	}

	public function test_rich_text_translation_keeps_its_formatting(): void {
		$markup = '<!-- wp:paragraph {"metadata":{"bindings":{"content":{"source":"mytheme/i18n","args":{"values":{"en_US":"<strong>Bold</strong> and <a href=\"https://example.com/en\">link</a>"}}}}}} -->
<p><strong>太字</strong></p>
<!-- /wp:paragraph -->';

		$this->assertStringContainsString(
			'><strong>Bold</strong> and <a href="https://example.com/en">link</a></p>',
			$this->render( $markup, 'en_US' )
		);
	}

	public function test_button_text_and_url(): void {
		$markup = '<!-- wp:button {"metadata":{"bindings":{"text":{"source":"mytheme/i18n","args":{"values":{"en_US":"Contact"}}},"url":{"source":"mytheme/i18n","args":{"values":{"en_US":"https://example.com/en"}}}}}} -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://example.com/ja">連絡</a></div>
<!-- /wp:button -->';

		$html = $this->render( $markup, 'en_US' );

		$this->assertStringContainsString( 'href="https://example.com/en"', $html );
		$this->assertStringContainsString( '>Contact</a>', $html );
	}

	public function test_image_alt_and_url(): void {
		$markup = '<!-- wp:image {"metadata":{"bindings":{"alt":{"source":"mytheme/i18n","args":{"values":{"en_US":"Workspace"}}},"url":{"source":"mytheme/i18n","args":{"values":{"en_US":"https://example.com/en.png"}}}}}} -->
<figure class="wp-block-image"><img src="https://example.com/ja.png" alt="作業スペース"/></figure>
<!-- /wp:image -->';

		$html = $this->render( $markup, 'en_US' );

		$this->assertStringContainsString( 'src="https://example.com/en.png"', $html );
		$this->assertStringContainsString( 'alt="Workspace"', $html );
	}
}
