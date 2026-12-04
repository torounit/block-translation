/**
 * Internal dependencies
 */
import { getLanguageName } from './locale';

export type Language = {
	locale: string;
	name: string;
};

type ServerConfig = {
	source: string;
	defaultLocale: string;
	initialLocale: string;
	locales: string[];
	blocks: Record< string, string[] >;
};

type Config = ServerConfig & {
	languages: Language[];
};

declare global {
	interface Window {
		blockTranslation?: ServerConfig;
	}
}

const serverConfig: ServerConfig = window.blockTranslation ?? {
	source: 'block-translation/i18n',
	defaultLocale: 'en_US',
	initialLocale: 'en_US',
	locales: [ 'en_US' ],
	blocks: {},
};

export const config: Config = {
	...serverConfig,
	languages: serverConfig.locales.map( ( locale ) => ( {
		locale,
		name: getLanguageName( locale, document.documentElement.lang ),
	} ) ),
};
