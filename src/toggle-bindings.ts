export type Bindings = Record< string, { source?: string } | undefined >;

/**
 * Adds or removes the bindings of a source. Bindings of other sources are left alone.
 *
 * @param bindings   Current bindings of the block.
 * @param attributes Translatable attributes of the block.
 * @param source     Name of the bindings source.
 * @param enable     Whether to add or remove the bindings.
 */
export const toggleBindings = (
	bindings: Bindings,
	attributes: string[],
	source: string,
	enable: boolean
): Bindings | undefined => {
	const next: Bindings = { ...bindings };

	for ( const attribute of attributes ) {
		const current = next[ attribute ]?.source;
		if ( enable && ! current ) {
			next[ attribute ] = { source };
		} else if ( ! enable && current === source ) {
			delete next[ attribute ];
		}
	}

	return Object.keys( next ).length ? next : undefined;
};
