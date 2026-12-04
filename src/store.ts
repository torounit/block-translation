/**
 * WordPress dependencies
 */
import {
	createReduxStore,
	createRegistrySelector,
	register,
} from '@wordpress/data';
import { store as preferencesStore } from '@wordpress/preferences';

/**
 * Internal dependencies
 */
import { config } from './config';
import { resolveLocale } from './locale';

const SCOPE = 'block-translation';

/**
 * The language being edited.
 *
 * A choice is kept in the preferences store, so it is remembered per user across reloads.
 */
export const store = createReduxStore( SCOPE, {
	reducer: ( state: Record< string, never > = {} ) => state,
	actions: {
		setLocale:
			( locale: string ) =>
			( { registry }: { registry: any } ) => {
				const { set } = registry.dispatch( preferencesStore );
				set( SCOPE, 'locale', locale );
				set( SCOPE, 'basis', config.initialLocale );
			},
	},
	selectors: {
		getLocale: createRegistrySelector(
			( select: any ) => (): string =>
				resolveLocale(
					{
						locale: select( preferencesStore ).get(
							SCOPE,
							'locale'
						),
						basis: select( preferencesStore ).get( SCOPE, 'basis' ),
					},
					config.languages.map( ( language ) => language.locale ),
					config.initialLocale
				)
		),
	},
} );

register( store );
