/**
 * External dependencies
 */
import { describe, expect, it } from 'vitest';

/**
 * Internal dependencies
 */
import { findUntranslated } from '../untranslated';

const SOURCE = 'block-translation/i18n';

const bound = ( values?: Record< string, unknown > ) => ( {
	source: SOURCE,
	...( values ? { args: { values } } : {} ),
} );

describe( 'findUntranslated', () => {
	it( 'reports a bound text without a translation', () => {
		const blocks = [
			{
				clientId: 'a',
				name: 'core/paragraph',
				attributes: {
					content: '<strong>こんにちは</strong>',
					metadata: { bindings: { content: bound() } },
				},
			},
			{
				clientId: 'b',
				name: 'core/heading',
				attributes: {
					content: '見出し',
					metadata: {
						bindings: { content: bound( { en_US: 'Heading' } ) },
					},
				},
			},
		];

		expect( findUntranslated( blocks, 'en_US', SOURCE ) ).toEqual( [
			{
				clientId: 'a',
				name: 'core/paragraph',
				attributes: [ 'content' ],
				text: 'こんにちは',
			},
		] );
	} );

	it( 'treats an empty translation as translated', () => {
		const blocks = [
			{
				clientId: 'a',
				name: 'core/image',
				attributes: {
					alt: '作業スペース',
					metadata: { bindings: { alt: bound( { en_US: '' } ) } },
				},
			},
		];

		expect( findUntranslated( blocks, 'en_US', SOURCE ) ).toEqual( [] );
	} );

	it( 'ignores what does not need a translation', () => {
		const blocks = [
			{
				// Not bound.
				clientId: 'a',
				name: 'core/paragraph',
				attributes: { content: 'そのまま' },
			},
			{
				// Bound to another source.
				clientId: 'b',
				name: 'core/paragraph',
				attributes: {
					content: 'メタ',
					metadata: {
						bindings: { content: { source: 'core/post-meta' } },
					},
				},
			},
			{
				// Only language-neutral or empty attributes are missing.
				clientId: 'c',
				name: 'core/image',
				attributes: {
					id: 7,
					url: 'https://example.com/a.png',
					alt: '',
					metadata: {
						bindings: { id: bound(), url: bound(), alt: bound() },
					},
				},
			},
		];

		expect( findUntranslated( blocks, 'en_US', SOURCE ) ).toEqual( [] );
	} );
} );
