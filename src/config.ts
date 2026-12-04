export type Language = {
	locale: string;
	name: string;
};

type Config = {
	source: string;
	defaultLocale: string;
	languages: Language[];
	blocks: Record< string, string[] >;
};

declare global {
	interface Window {
		blockTranslation?: Config;
	}
}

export const config: Config = window.blockTranslation ?? {
	source: 'mytheme/i18n',
	defaultLocale: 'en_US',
	languages: [ { locale: 'en_US', name: 'English' } ],
	blocks: {},
};
