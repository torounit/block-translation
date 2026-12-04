export type BlockLike = {
	clientId: string;
	name: string;
	attributes: Record< string, any >;
};

export type Untranslated = {
	clientId: string;
	name: string;
	attributes: string[];
	text: string;
};

/**
 * Attributes that may well be the same in every language: the same image, the same link.
 * A missing translation of them is not reported.
 */
const LANGUAGE_NEUTRAL_ATTRIBUTES = [ 'id', 'url' ];

const toPlainText = ( value: unknown ): string =>
	String( value ?? '' )
		.replace( /<[^>]*>/g, '' )
		.trim();

/**
 * Lists the blocks that have text in the base language but no translation for a locale.
 *
 * @param blocks Blocks to look at, flattened.
 * @param locale Locale to check.
 * @param source Name of the bindings source.
 */
export const findUntranslated = (
	blocks: BlockLike[],
	locale: string,
	source: string
): Untranslated[] => {
	const result: Untranslated[] = [];

	for ( const { clientId, name, attributes } of blocks ) {
		const bindings: Record< string, any > =
			attributes?.metadata?.bindings ?? {};

		const missing = Object.keys( bindings ).filter(
			( attribute ) =>
				bindings[ attribute ]?.source === source &&
				! LANGUAGE_NEUTRAL_ATTRIBUTES.includes( attribute ) &&
				toPlainText( attributes[ attribute ] ) !== '' &&
				bindings[ attribute ]?.args?.values?.[ locale ] === undefined
		);

		if ( missing.length ) {
			result.push( {
				clientId,
				name,
				attributes: missing,
				text: toPlainText( attributes[ missing[ 0 ] ] ),
			} );
		}
	}

	return result;
};
