/**
 * WordPress dependencies
 */
import { useDispatch, useSelect } from '@wordpress/data';
import { registerPlugin } from '@wordpress/plugins';
import { PluginSidebar, PluginSidebarMoreMenuItem } from '@wordpress/editor';
import { PanelBody, SelectControl } from '@wordpress/components';
import { store as noticesStore } from '@wordpress/notices';
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { config } from './config';
import { getLocaleLabel } from './locale';
import { store } from './store';
import { UntranslatedPanel } from './untranslated-panel';
import './source';
import './translatable-control';

const SIDEBAR_NAME = 'block-translation-sidebar';
const NOTICE_ID = 'block-translation-locale';
const LOCALES = config.languages.map( ( language ) => language.locale );

const useLocale = () =>
	useSelect( ( select ) => select( store ).getLocale(), [] );

/**
 * Icon of the sidebar button in the editor header: always shows the language being edited.
 * Filled when it is not the base language, as edits then go to the translations.
 */
const LocaleBadge = () => {
	const locale = useLocale();
	const isBase = locale === config.defaultLocale;

	return (
		<span
			style={ {
				display: 'inline-block',
				minWidth: 24,
				padding: '0 4px',
				borderRadius: 2,
				fontSize: 11,
				fontWeight: 600,
				lineHeight: '20px',
				textAlign: 'center',
				background: isBase
					? 'transparent'
					: 'var(--wp-admin-theme-color)',
				color: isBase ? 'inherit' : '#fff',
				boxShadow: isBase ? 'inset 0 0 0 1px currentColor' : 'none',
			} }
		>
			{ getLocaleLabel( locale, LOCALES ) }
		</span>
	);
};

const LanguageSidebar = () => {
	const locale = useLocale();
	const { setLocale } = useDispatch( store );
	const { createInfoNotice } = useDispatch( noticesStore );
	const title = __( 'Translation', 'block-translation' );

	const onChange = ( next: string ) => {
		setLocale( next );
		const language = config.languages.find(
			( { locale: value } ) => value === next
		);
		createInfoNotice(
			sprintf(
				/* translators: %s: language name. */
				__( 'Editing language: %s', 'block-translation' ),
				language?.name ?? next
			),
			{ id: NOTICE_ID, type: 'snackbar' }
		);
	};

	return (
		<>
			<PluginSidebarMoreMenuItem target={ SIDEBAR_NAME }>
				{ title }
			</PluginSidebarMoreMenuItem>
			<PluginSidebar
				name={ SIDEBAR_NAME }
				title={ title }
				icon={ <LocaleBadge /> }
			>
				<PanelBody>
					<SelectControl
						__next40pxDefaultSize
						label={ __( 'Editing language', 'block-translation' ) }
						help={
							locale === config.defaultLocale
								? __(
										'Edits change the text of the base language.',
										'block-translation'
									)
								: __(
										'Edits change the translations of this language only.',
										'block-translation'
									)
						}
						value={ locale }
						options={ config.languages.map( ( language ) => ( {
							label: language.name,
							value: language.locale,
						} ) ) }
						onChange={ onChange }
					/>
				</PanelBody>
				<UntranslatedPanel />
			</PluginSidebar>
		</>
	);
};

registerPlugin( 'block-translation', {
	render: LanguageSidebar,
} );
