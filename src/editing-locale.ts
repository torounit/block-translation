/**
 * WordPress dependencies
 */
import { useDispatch, useSelect } from '@wordpress/data';
import { store as preferencesStore } from '@wordpress/preferences';

/**
 * Internal dependencies
 */
import { config } from './config';
import { resolveLocale } from './locale';

const SCOPE = 'block-translation';
const LOCALES = config.languages.map( ( language ) => language.locale );

/**
 * The language being edited.
 *
 * A choice is kept in the preferences store, so it is remembered per user across reloads.
 *
 * @param select The `select` of a registry.
 */
export const getEditingLocale = ( select: Function ): string =>
	resolveLocale(
		{
			locale: select( preferencesStore ).get( SCOPE, 'locale' ),
			basis: select( preferencesStore ).get( SCOPE, 'basis' ),
		},
		LOCALES,
		config.initialLocale
	);

export const useEditingLocale = (): string =>
	useSelect( ( select ) => getEditingLocale( select ), [] );

export const useSetEditingLocale = () => {
	const { set } = useDispatch( preferencesStore );

	return ( locale: string ) => {
		set( SCOPE, 'locale', locale );
		set( SCOPE, 'basis', config.initialLocale );
	};
};
