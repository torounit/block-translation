export type LocalePreference = {
	locale?: unknown;
	basis?: unknown;
};

/**
 * The language being edited.
 *
 * Starts from the initial locale (the language of the user). A choice made in the
 * editor is remembered together with the initial locale it was made under, and is
 * dropped when that changes: switching the admin language switches the editing language.
 *
 * @param preference    Remembered choice.
 * @param locales       Available locales.
 * @param initialLocale Locale to start editing in.
 */
export const resolveLocale = (
	preference: LocalePreference,
	locales: string[],
	initialLocale: string
): string =>
	typeof preference.locale === 'string' &&
	locales.includes( preference.locale ) &&
	preference.basis === initialLocale
		? preference.locale
		: initialLocale;

/**
 * Short label of a locale for the editor header, e.g. `JA` for `ja` and `EN` for `en_US`.
 * Keeps the region when another available locale shares the language.
 *
 * @param locale  Locale to label.
 * @param locales Available locales.
 */
export const getLocaleLabel = ( locale: string, locales: string[] ): string => {
	const [ language, region ] = locale.split( '_' );
	const isAmbiguous = locales.some(
		( other ) => other !== locale && other.split( '_' )[ 0 ] === language
	);

	return isAmbiguous && region
		? `${ language.toUpperCase() }-${ region }`
		: language.toUpperCase();
};

/**
 * Name of a language in the language of the admin screen, e.g. `英語 (アメリカ合衆国)`.
 * Falls back to the locale itself.
 *
 * @param locale        Locale to name, as WordPress writes it (`en_US`).
 * @param displayLocale Language to name it in, as a BCP 47 tag (`ja`).
 */
export const getLanguageName = (
	locale: string,
	displayLocale: string
): string => {
	try {
		const names = new Intl.DisplayNames( [ displayLocale || 'en' ], {
			type: 'language',
			languageDisplay: 'standard',
		} );
		return names.of( locale.replace( /_/g, '-' ) ) ?? locale;
	} catch {
		return locale;
	}
};
