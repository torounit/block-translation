/**
 * WordPress dependencies
 */
import { registerBlockBindingsSource } from '@wordpress/blocks';
import { store as blockEditorStore } from '@wordpress/block-editor';

/**
 * Internal dependencies
 */
import { config } from './config';
import { getEditingLocale } from './editing-locale';

type Binding = {
	source?: string;
	args?: {
		values?: Record< string, string | number >;
	};
	newValue?: unknown;
};

type Bindings = Record< string, Binding >;

type SourceArgs = {
	select: Function;
	dispatch: Function;
	clientId: string;
	bindings: Bindings;
};

registerBlockBindingsSource( {
	name: config.source,

	// Base language: the raw attribute in the store.
	// Other languages: `values[ locale ]`, falling back to the raw attribute.
	getValues( { select, clientId, bindings }: SourceArgs ) {
		const locale: string = getEditingLocale( select );
		const attributes =
			select( blockEditorStore ).getBlockAttributes( clientId ) ?? {};
		const values: Record< string, unknown > = {};

		for ( const [ attribute, binding ] of Object.entries( bindings ) ) {
			const translated =
				locale === config.defaultLocale
					? undefined
					: binding.args?.values?.[ locale ];
			values[ attribute ] = translated ?? attributes[ attribute ];
		}

		return values;
	},

	// Base language: update the raw attribute.
	// Other languages: update `args.values[ locale ]` of the binding.
	setValues( { select, dispatch, clientId, bindings }: SourceArgs ) {
		const locale: string = getEditingLocale( select );
		const { updateBlockAttributes } = dispatch( blockEditorStore );

		if ( locale === config.defaultLocale ) {
			const attributes: Record< string, unknown > = {};
			for ( const [ attribute, { newValue } ] of Object.entries(
				bindings
			) ) {
				attributes[ attribute ] = newValue;
			}
			updateBlockAttributes( clientId, attributes );
			return;
		}

		const { metadata } =
			select( blockEditorStore ).getBlockAttributes( clientId ) ?? {};
		const nextBindings: Bindings = { ...metadata?.bindings };

		for ( const [ attribute, { newValue } ] of Object.entries(
			bindings
		) ) {
			const current = nextBindings[ attribute ];
			nextBindings[ attribute ] = {
				...current,
				args: {
					...current?.args,
					values: {
						...current?.args?.values,
						// Numbers are kept as is: the image `id` is one.
						[ locale ]:
							typeof newValue === 'number'
								? newValue
								: String( newValue ?? '' ),
					},
				},
			};
		}

		updateBlockAttributes( clientId, {
			metadata: { ...metadata, bindings: nextBindings },
		} );
	},

	canUserEditValue() {
		return true;
	},
} );
