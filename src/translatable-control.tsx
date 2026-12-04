/**
 * WordPress dependencies
 */
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarButton, ToolbarGroup } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { config } from './config';
import { toggleBindings, type Bindings } from './toggle-bindings';

type BlockEditProps = {
	name: string;
	attributes: {
		metadata?: { bindings?: Bindings } & Record< string, unknown >;
	};
	setAttributes: ( attributes: Record< string, unknown > ) => void;
};

const withTranslatableControl = createHigherOrderComponent(
	( BlockEdit: any ) => ( props: BlockEditProps ) => {
		const attributes = config.blocks[ props.name ];

		if ( ! attributes ) {
			return <BlockEdit { ...props } />;
		}

		const { metadata } = props.attributes;
		const bindings = metadata?.bindings ?? {};
		const isTranslatable = attributes.some(
			( attribute ) => bindings[ attribute ]?.source === config.source
		);

		const toggle = () => {
			const { bindings: _, ...rest } = metadata ?? {};
			const nextBindings = toggleBindings(
				bindings,
				attributes,
				config.source,
				! isTranslatable
			);
			const nextMetadata = nextBindings
				? { ...rest, bindings: nextBindings }
				: rest;

			props.setAttributes( {
				metadata: Object.keys( nextMetadata ).length
					? nextMetadata
					: undefined,
			} );
		};

		return (
			<>
				<BlockEdit { ...props } />
				<BlockControls group="other">
					<ToolbarGroup>
						<ToolbarButton
							icon="translation"
							label={
								isTranslatable
									? __(
											'Stop translating',
											'block-translation'
										)
									: __(
											'Make translatable',
											'block-translation'
										)
							}
							isPressed={ isTranslatable }
							onClick={ toggle }
						/>
					</ToolbarGroup>
				</BlockControls>
			</>
		);
	},
	'withTranslatableControl'
);

addFilter(
	'editor.BlockEdit',
	'block-translation/translatable-control',
	withTranslatableControl
);
