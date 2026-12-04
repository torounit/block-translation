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
 * Kept in the preferences store, so it is remembered per user across reloads.
 */
export const store = createReduxStore( SCOPE, {
	reducer: ( state: Record< string, never > = {} ) => state,
	actions: {
		setLocale:
			( locale: string ) =>
			( { registry }: { registry: any } ) => {
				registry
					.dispatch( preferencesStore )
					.set( SCOPE, 'locale', locale );
			},
	},
	selectors: {
		getLocale: createRegistrySelector(
			( select: any ) => (): string =>
				resolveLocale(
					select( preferencesStore ).get( SCOPE, 'locale' ),
					config.languages.map( ( language ) => language.locale ),
					config.defaultLocale
				)
		),
	},
} );

register( store );
