/**
 * External dependencies
 */
import { describe, expect, it } from 'vitest';

/**
 * Internal dependencies
 */
import { getLocaleLabel, resolveLocale } from '../locale';

describe( 'resolveLocale', () => {
	const locales = [ 'ja', 'en_US' ];

	it( 'keeps an available locale', () => {
		expect( resolveLocale( 'en_US', locales, 'ja' ) ).toBe( 'en_US' );
	} );

	it( 'falls back to the base language', () => {
		expect( resolveLocale( undefined, locales, 'ja' ) ).toBe( 'ja' );
		expect( resolveLocale( 'fr_FR', locales, 'ja' ) ).toBe( 'ja' );
	} );
} );

describe( 'getLocaleLabel', () => {
	it( 'uses the language', () => {
		expect( getLocaleLabel( 'ja', [ 'ja', 'en_US' ] ) ).toBe( 'JA' );
		expect( getLocaleLabel( 'en_US', [ 'ja', 'en_US' ] ) ).toBe( 'EN' );
	} );

	it( 'keeps the region when the language is shared', () => {
		expect( getLocaleLabel( 'en_GB', [ 'en_US', 'en_GB' ] ) ).toBe(
			'EN-GB'
		);
	} );
} );
