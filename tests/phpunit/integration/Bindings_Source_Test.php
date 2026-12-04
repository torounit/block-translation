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
		$markup = '<!-- wp:heading {"metadata":{"bindings":{"content":{"source":"block-translation/i18n","args":{"values":{"en_US":"Hello"}}}}}} -->
<h2 class="wp-block-heading">こんにちは</h2>
<!-- /wp:heading -->';

		$this->assertSame( '<h2 class="wp-block-heading">こんにちは</h2>', $this->render( $markup, 'ja' ) );
	}

	public function test_other_language_replaces_the_text(): void {
		$markup = '<!-- wp:heading {"metadata":{"bindings":{"content":{"source":"block-translation/i18n","args":{"values":{"en_US":"Hello"}}}}}} -->
<h2 class="wp-block-heading">こんにちは</h2>
<!-- /wp:heading -->';

		$this->assertSame( '<h2 class="wp-block-heading">Hello</h2>', $this->render( $markup, 'en_US' ) );
	}

	public function test_missing_translation_keeps_the_markup(): void {
		$markup = '<!-- wp:heading {"metadata":{"bindings":{"content":{"source":"block-translation/i18n","args":{"values":{"en_US":"Hello"}}}}}} -->
<h2 class="wp-block-heading">こんにちは</h2>
<!-- /wp:heading -->';

		$this->assertSame( '<h2 class="wp-block-heading">こんにちは</h2>', $this->render( $markup, 'fr_FR' ) );
	}

	public function test_binding_without_args_keeps_the_markup(): void {
		$markup = '<!-- wp:paragraph {"metadata":{"bindings":{"content":{"source":"block-translation/i18n"}}}} -->
<p>訳なし</p>
<!-- /wp:paragraph -->';

		$this->assertStringContainsString( '>訳なし</p>', $this->render( $markup, 'en_US' ) );
	}

	public function test_rich_text_translation_keeps_its_formatting(): void {
		$markup = '<!-- wp:paragraph {"metadata":{"bindings":{"content":{"source":"block-translation/i18n","args":{"values":{"en_US":"<strong>Bold</strong> and <a href=\"https://example.com/en\">link</a>"}}}}}} -->
<p><strong>太字</strong></p>
<!-- /wp:paragraph -->';

		$this->assertStringContainsString(
			'><strong>Bold</strong> and <a href="https://example.com/en">link</a></p>',
			$this->render( $markup, 'en_US' )
		);
	}

	public function test_button_text_and_url(): void {
		$markup = '<!-- wp:button {"metadata":{"bindings":{"text":{"source":"block-translation/i18n","args":{"values":{"en_US":"Contact"}}},"url":{"source":"block-translation/i18n","args":{"values":{"en_US":"https://example.com/en"}}}}}} -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://example.com/ja">連絡</a></div>
<!-- /wp:button -->';

		$html = $this->render( $markup, 'en_US' );

		$this->assertStringContainsString( 'href="https://example.com/en"', $html );
		$this->assertStringContainsString( '>Contact</a>', $html );
	}

	public function test_image_alt_and_url(): void {
		$markup = '<!-- wp:image {"metadata":{"bindings":{"alt":{"source":"block-translation/i18n","args":{"values":{"en_US":"Workspace"}}},"url":{"source":"block-translation/i18n","args":{"values":{"en_US":"https://example.com/en.png"}}}}}} -->
<figure class="wp-block-image"><img src="https://example.com/ja.png" alt="作業スペース"/></figure>
<!-- /wp:image -->';

		$html = $this->render( $markup, 'en_US' );

		$this->assertStringContainsString( 'src="https://example.com/en.png"', $html );
		$this->assertStringContainsString( 'alt="Workspace"', $html );
	}

	public function test_image_caption(): void {
		$markup = '<!-- wp:image {"metadata":{"bindings":{"caption":{"source":"block-translation/i18n","args":{"values":{"en_US":"English caption"}}}}}} -->
<figure class="wp-block-image"><img src="https://example.com/a.png" alt=""/><figcaption class="wp-element-caption">キャプション</figcaption></figure>
<!-- /wp:image -->';

		$this->assertStringContainsString( '>English caption</figcaption>', $this->render( $markup, 'en_US' ) );
	}

	/**
	 * A caption is only replaced, never added: the base language needs one too.
	 */
	public function test_image_caption_is_not_added_without_figcaption(): void {
		$markup = '<!-- wp:image {"metadata":{"bindings":{"caption":{"source":"block-translation/i18n","args":{"values":{"en_US":"English caption"}}}}}} -->
<figure class="wp-block-image"><img src="https://example.com/a.png" alt=""/></figure>
<!-- /wp:image -->';

		$this->assertStringNotContainsString( 'English caption', $this->render( $markup, 'en_US' ) );
	}

	public function test_navigation_link_url(): void {
		$markup = '<!-- wp:navigation-link {"label":"会社概要","url":"/about/","kind":"custom","metadata":{"bindings":{"url":{"source":"block-translation/i18n","args":{"values":{"en_US":"/en/about/"}}}}}} /-->';

		$this->assertStringContainsString( 'href="/en/about/"', $this->render( $markup, 'en_US' ) );
		$this->assertStringContainsString( 'href="/about/"', $this->render( $markup, 'ja' ) );
	}

	/**
	 * Binding only `url` leaves the class of the base attachment, so no srcset is added.
	 * Binding `id` as well switches the attachment.
	 */
	public function test_image_id_switches_the_attachment(): void {
		$ja     = self::factory()->attachment->create_upload_object( DIR_TESTDATA . '/images/canola.jpg' );
		$en     = self::factory()->attachment->create_upload_object( DIR_TESTDATA . '/images/33772.jpg' );
		$ja_url = wp_get_attachment_image_url( $ja, 'medium' );
		$en_url = wp_get_attachment_image_url( $en, 'medium' );
		$url    = '"url":{"source":"block-translation/i18n","args":{"values":{"en_US":"' . $en_url . '"}}}';
		$id     = '"id":{"source":"block-translation/i18n","args":{"values":{"en_US":' . $en . '}}}';
		$html   = '<figure class="wp-block-image size-medium"><img src="' . $ja_url . '" alt="" class="wp-image-' . $ja . '"/></figure>';

		$url_only   = '<!-- wp:image {"id":' . $ja . ',"sizeSlug":"medium","metadata":{"bindings":{' . $url . '}}} -->' . $html . '<!-- /wp:image -->';
		$url_and_id = '<!-- wp:image {"id":' . $ja . ',"sizeSlug":"medium","metadata":{"bindings":{' . $url . ',' . $id . '}}} -->' . $html . '<!-- /wp:image -->';

		$rendered = wp_filter_content_tags( $this->render( $url_only, 'en_US' ), 'template' );
		$this->assertStringContainsString( 'src="' . $en_url . '"', $rendered );
		$this->assertStringContainsString( 'wp-image-' . $ja . '"', $rendered );
		$this->assertStringNotContainsString( 'srcset=', $rendered );

		$rendered = wp_filter_content_tags( $this->render( $url_and_id, 'en_US' ), 'template' );
		$this->assertStringContainsString( 'src="' . $en_url . '"', $rendered );
		$this->assertStringContainsString( 'wp-image-' . $en . '"', $rendered );
		$this->assertStringContainsString( 'srcset=', $rendered );
	}

	/**
	 * Core does not let `label` be bound: the plugin adds it to the supported attributes.
	 */
	public function test_navigation_link_label(): void {
		$markup = '<!-- wp:navigation-link {"label":"会社概要","url":"/about/","kind":"custom","metadata":{"bindings":{"label":{"source":"block-translation/i18n","args":{"values":{"en_US":"About"}}}}}} /-->';

		$this->assertStringContainsString( '>About</span>', $this->render( $markup, 'en_US' ) );
		$this->assertStringContainsString( '>会社概要</span>', $this->render( $markup, 'ja' ) );
	}

	public function test_translatable_attributes_are_limited_to_supported_ones(): void {
		$attributes = ( new \Block_Translation\Translatable_Attributes() )->get_all();

		$this->assertSame( array( 'content' ), $attributes['core/paragraph'] );
		$this->assertContains( 'label', $attributes['core/navigation-link'] );
		$this->assertContains( 'id', $attributes['core/image'] );

		foreach ( $attributes as $block_name => $names ) {
			$this->assertSame( array(), array_diff( $names, get_block_bindings_supported_attributes( $block_name ) ) );
		}
	}
}
