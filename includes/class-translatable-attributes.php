<?php
/**
 * Block attributes that can be translated.
 *
 * @package Block_Translation
 */

declare(strict_types=1);

namespace Block_Translation;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Class Translatable_Attributes
 */
class Translatable_Attributes {

	/**
	 * Attributes to bind when a block is made translatable.
	 *
	 * An image binds `id` together with `url`: without it the class and the srcset
	 * stay those of the attachment of the base language.
	 */
	private const ATTRIBUTES = array(
		'core/paragraph'          => array( 'content' ),
		'core/heading'            => array( 'content' ),
		'core/button'             => array( 'text', 'url' ),
		'core/image'              => array( 'id', 'url', 'alt', 'title', 'caption' ),
		'core/navigation-link'    => array( 'label', 'url' ),
		'core/navigation-submenu' => array( 'label', 'url' ),
	);

	/**
	 * Attributes that core does not let bind by default.
	 */
	private const EXTRA_SUPPORTED_ATTRIBUTES = array(
		'core/navigation-link'    => array( 'label' ),
		'core/navigation-submenu' => array( 'label' ),
	);

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public function register(): void {
		foreach ( array_keys( self::EXTRA_SUPPORTED_ATTRIBUTES ) as $block_name ) {
			add_filter( "block_bindings_supported_attributes_{$block_name}", array( $this, 'add_supported_attributes' ) );
		}
	}

	/**
	 * Let the extra attributes be bound.
	 *
	 * @param string[] $attributes Supported attributes of the block.
	 * @return string[]
	 */
	public function add_supported_attributes( array $attributes ): array {
		$block_name = substr( current_filter(), strlen( 'block_bindings_supported_attributes_' ) );
		$extra      = self::EXTRA_SUPPORTED_ATTRIBUTES[ $block_name ] ?? array();

		return array_values( array_unique( array_merge( $attributes, $extra ) ) );
	}

	/**
	 * Translatable attributes per block, limited to what this WordPress can bind.
	 *
	 * @return array<string, string[]>
	 */
	public function get_all(): array {
		$result = array();

		foreach ( self::ATTRIBUTES as $block_name => $attributes ) {
			$supported = array_values( array_intersect( $attributes, get_block_bindings_supported_attributes( $block_name ) ) );

			if ( $supported ) {
				$result[ $block_name ] = $supported;
			}
		}

		return $result;
	}
}
