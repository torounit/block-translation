/**
 * WordPress dependencies
 */
import { useMemo } from '@wordpress/element';
import { useDispatch, useSelect } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { store as blocksStore } from '@wordpress/blocks';
import { Button, PanelBody } from '@wordpress/components';
import { __, _n, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { config } from './config';
import { store } from './store';
import { findUntranslated, type Untranslated } from './untranslated';

const OTHER_LANGUAGES = config.languages.filter(
	( language ) => language.locale !== config.defaultLocale
);

/**
 * Untranslated texts per locale, of every block of the editor, including those
 * of template parts and synced patterns shown in it.
 */
const useUntranslated = (): Record< string, Untranslated[] > => {
	// Serialized, so the component only renders again when the result changes.
	const json = useSelect( ( select ) => {
		const {
			getClientIdsWithDescendants,
			getBlockName,
			getBlockAttributes,
		} = select( blockEditorStore ) as any;

		const blocks = getClientIdsWithDescendants().map(
			( clientId: string ) => ( {
				clientId,
				name: getBlockName( clientId ),
				attributes: getBlockAttributes( clientId ),
			} )
		);

		return JSON.stringify(
			Object.fromEntries(
				OTHER_LANGUAGES.map( ( { locale } ) => [
					locale,
					findUntranslated( blocks, locale, config.source ),
				] )
			)
		);
	}, [] );

	return useMemo( () => JSON.parse( json ), [ json ] );
};

const UntranslatedList = ( { items }: { items: Untranslated[] } ) => {
	const { selectBlock } = useDispatch( blockEditorStore );
	const getBlockType = useSelect(
		( select ) => select( blocksStore ).getBlockType,
		[]
	);

	if ( ! items.length ) {
		return (
			<p>{ __( 'Everything is translated.', 'block-translation' ) }</p>
		);
	}

	return (
		<ul style={ { margin: 0 } }>
			{ items.map( ( item ) => (
				<li key={ item.clientId } style={ { margin: 0 } }>
					<Button
						variant="tertiary"
						onClick={ () => selectBlock( item.clientId ) }
						style={ {
							display: 'block',
							width: '100%',
							height: 'auto',
							padding: '6px 8px',
							textAlign: 'left',
						} }
					>
						<span
							style={ {
								display: 'block',
								fontSize: 11,
								opacity: 0.7,
							} }
						>
							{ getBlockType( item.name )?.title ?? item.name }
						</span>
						<span
							style={ {
								display: 'block',
								overflow: 'hidden',
								textOverflow: 'ellipsis',
								whiteSpace: 'nowrap',
							} }
						>
							{ item.text }
						</span>
					</Button>
				</li>
			) ) }
		</ul>
	);
};

/**
 * Untranslated texts of what is open in the editor.
 *
 * In the base language: a count per language, which switches to that language.
 * In another language: the list of that language, which selects the block.
 */
export const UntranslatedPanel = () => {
	const untranslated = useUntranslated();
	const locale = useSelect( ( select ) => select( store ).getLocale(), [] );
	const { setLocale } = useDispatch( store );

	if ( ! OTHER_LANGUAGES.length ) {
		return null;
	}

	return (
		<PanelBody title={ __( 'Untranslated', 'block-translation' ) }>
			{ locale === config.defaultLocale ? (
				<ul style={ { margin: 0 } }>
					{ OTHER_LANGUAGES.map( ( language ) => {
						const count = untranslated[ language.locale ].length;

						return (
							<li key={ language.locale }>
								<Button
									variant="link"
									onClick={ () =>
										setLocale( language.locale )
									}
								>
									{ sprintf(
										/* translators: 1: language name, 2: number of untranslated texts. */
										_n(
											'%1$s: %2$d text',
											'%1$s: %2$d texts',
											count,
											'block-translation'
										),
										language.name,
										count
									) }
								</Button>
							</li>
						);
					} ) }
				</ul>
			) : (
				<UntranslatedList items={ untranslated[ locale ] ?? [] } />
			) }
		</PanelBody>
	);
};
