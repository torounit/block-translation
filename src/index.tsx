/**
 * WordPress dependencies
 */
import { useDispatch, useSelect } from '@wordpress/data';
import { registerPlugin } from '@wordpress/plugins';
import { PluginSidebar, PluginSidebarMoreMenuItem } from '@wordpress/editor';
import { PanelBody, SelectControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { config } from './config';
import { store } from './store';
import './source';
import './translatable-control';

const SIDEBAR_NAME = 'block-translation-sidebar';

/**
 * Temporary home of the editing language switcher. Where it should live is an open question.
 */
const LanguageSidebar = () => {
	const locale = useSelect( ( select ) => select( store ).getLocale(), [] );
	const { setLocale } = useDispatch( store );
	const title = __( 'Translation', 'block-translation' );

	return (
		<>
			<PluginSidebarMoreMenuItem target={ SIDEBAR_NAME }>
				{ title }
			</PluginSidebarMoreMenuItem>
			<PluginSidebar name={ SIDEBAR_NAME } title={ title }>
				<PanelBody>
					<SelectControl
						__next40pxDefaultSize
						label={ __( 'Editing language', 'block-translation' ) }
						value={ locale }
						options={ config.languages.map( ( language ) => ( {
							label: language.name,
							value: language.locale,
						} ) ) }
						onChange={ setLocale }
					/>
				</PanelBody>
			</PluginSidebar>
		</>
	);
};

registerPlugin( 'block-translation', {
	render: LanguageSidebar,
	icon: 'translation',
} );
