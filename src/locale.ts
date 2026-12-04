/**
 * Falls back to the base language when the remembered locale is no longer available.
 *
 * @param locale        Remembered locale.
 * @param locales       Available locales.
 * @param defaultLocale Locale of the base language.
 */
export const resolveLocale = (
	locale: unknown,
	locales: string[],
	defaultLocale: string
): string =>
	typeof locale === 'string' && locales.includes( locale )
		? locale
		: defaultLocale;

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
