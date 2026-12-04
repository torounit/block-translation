/**
 * External dependencies
 */
import { describe, expect, it } from 'vitest';

/**
 * Internal dependencies
 */
import { getLanguageName, getLocaleLabel, resolveLocale } from '../locale';

describe( 'resolveLocale', () => {
	const locales = [ 'ja', 'en_US' ];

	it( 'starts from the initial locale', () => {
		expect( resolveLocale( {}, locales, 'en_US' ) ).toBe( 'en_US' );
	} );

	it( 'keeps a choice made under the same initial locale', () => {
		expect(
			resolveLocale( { locale: 'ja', basis: 'en_US' }, locales, 'en_US' )
		).toBe( 'ja' );
	} );

	it( 'drops the choice when the initial locale changes', () => {
		expect(
			resolveLocale( { locale: 'ja', basis: 'en_US' }, locales, 'ja' )
		).toBe( 'ja' );
		expect(
			resolveLocale( { locale: 'en_US', basis: 'en_US' }, locales, 'ja' )
		).toBe( 'ja' );
	} );

	it( 'drops a choice that is no longer available', () => {
		expect(
			resolveLocale( { locale: 'fr_FR', basis: 'ja' }, locales, 'ja' )
		).toBe( 'ja' );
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

describe( 'getLanguageName', () => {
	it( 'names a language in the display language', () => {
		expect( getLanguageName( 'ja', 'en' ) ).toBe( 'Japanese' );
		expect( getLanguageName( 'en_US', 'en' ) ).toBe(
			'English (United States)'
		);
	} );

	it( 'falls back to the locale', () => {
		expect( getLanguageName( 'not a locale', 'en' ) ).toBe(
			'not a locale'
		);
	} );
} );
