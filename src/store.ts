/**
 * WordPress dependencies
 */
import { createReduxStore, register } from '@wordpress/data';

/**
 * Internal dependencies
 */
import { config } from './config';

type State = {
	locale: string;
};

type Action = {
	type: 'SET_LOCALE';
	locale: string;
};

const DEFAULT_STATE: State = {
	locale: config.defaultLocale,
};

/**
 * Holds the language being edited. Not persisted: it resets on reload.
 */
export const store = createReduxStore( 'block-translation', {
	reducer( state: State = DEFAULT_STATE, action: Action ): State {
		if ( action.type === 'SET_LOCALE' ) {
			return { ...state, locale: action.locale };
		}
		return state;
	},
	actions: {
		setLocale( locale: string ): Action {
			return { type: 'SET_LOCALE', locale };
		},
	},
	selectors: {
		getLocale( state: State ): string {
			return state.locale;
		},
	},
} );

register( store );
