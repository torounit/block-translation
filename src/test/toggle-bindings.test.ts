/**
 * External dependencies
 */
import { describe, expect, it } from 'vitest';

/**
 * Internal dependencies
 */
import { toggleBindings } from '../toggle-bindings';

const SOURCE = 'block-translation/i18n';

describe( 'toggleBindings', () => {
	it( 'binds every translatable attribute', () => {
		expect( toggleBindings( {}, [ 'text', 'url' ], SOURCE, true ) ).toEqual(
			{
				text: { source: SOURCE },
				url: { source: SOURCE },
			}
		);
	} );

	it( 'keeps bindings of other sources', () => {
		const bindings = { url: { source: 'core/post-meta' } };

		expect(
			toggleBindings( bindings, [ 'text', 'url' ], SOURCE, true )
		).toEqual( {
			text: { source: SOURCE },
			url: { source: 'core/post-meta' },
		} );
		expect(
			toggleBindings(
				{ ...bindings, text: { source: SOURCE } },
				[ 'text', 'url' ],
				SOURCE,
				false
			)
		).toEqual( bindings );
	} );

	it( 'returns undefined when no binding is left', () => {
		expect(
			toggleBindings(
				{ text: { source: SOURCE } },
				[ 'text' ],
				SOURCE,
				false
			)
		).toBeUndefined();
	} );
} );
