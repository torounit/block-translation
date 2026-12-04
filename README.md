# Block Translation

Translates the texts of a block theme (templates, template parts and patterns) per language, in the Site Editor.

Translations live in the block markup, in a [Block Bindings](https://developer.wordpress.org/block-editor/reference-guides/block-api/block-bindings/) source named `block-translation/i18n`. Saving a template and exporting the theme work as usual, and the translations go with the markup.

> [!NOTE]
> This is a technical verification, not a released plugin. It was verified on WordPress 7.3-alpha with [Bogo](https://wordpress.org/plugins/bogo/) 3.9.3 and [Create Block Theme](https://wordpress.org/plugins/create-block-theme/) 2.10.2.

## The problem

When a template is saved in the Site Editor, its patterns are expanded and their texts are fixed in the language of that moment. A theme translated with gettext (`.po` / `.mo`) loses its other languages there.

## Markup

A translatable block is a regular block with `metadata.bindings`. Its structure and styles do not change, and removing the bindings turns it back into a regular block.

- **Inner HTML**: the text of the base language (the site language).
- **`args.values`**: the texts of the other languages, keyed by locale. Only the languages that have a translation are listed.
- **`args`**: optional. A block that was just made translatable has none.

```html
<!-- wp:heading {"level":1,"metadata":{"bindings":{"content":{"source":"block-translation/i18n","args":{"values":{"en_US":"Make something beautiful"}}}}}} -->
<h1 class="wp-block-heading">美しいものをつくろう</h1>
<!-- /wp:heading -->
```

Texts and URLs are handled the same way. An image binds `id` together with `url`, so that the class and the `srcset` are those of the image of each language:

```html
<!-- wp:image {"id":7,"sizeSlug":"full","metadata":{"bindings":{
  "id":{"source":"block-translation/i18n","args":{"values":{"en_US":8}}},
  "url":{"source":"block-translation/i18n","args":{"values":{"en_US":"https://example.com/hero-en.png"}}},
  "alt":{"source":"block-translation/i18n","args":{"values":{"en_US":"Workspace"}}}
}}} -->
<figure class="wp-block-image size-full"><img src="https://example.com/hero.png" alt="作業スペース" class="wp-image-7"/></figure>
<!-- /wp:image -->
```

### Supported blocks and attributes

| Block | Attributes | Notes |
| --- | --- | --- |
| `core/paragraph` | `content` | Formatting (bold, links) is kept |
| `core/heading` | `content` | |
| `core/button` | `text`, `url` | |
| `core/image` | `id`, `url`, `alt`, `title`, `caption` | A caption is only replaced when the base language has one |
| `core/navigation-link` | `label`, `url` | Core does not let `label` be bound; the plugin adds it |
| `core/navigation-submenu` | `label`, `url` | Same as above |

The list is limited to what the running WordPress can bind (`get_block_bindings_supported_attributes()`).

## How values are resolved

| Where | Base language | Other languages |
| --- | --- | --- |
| Front end | The markup is kept | `values[locale]`, or the markup when there is none |
| Editor, display | The raw attribute | `values[locale]`, or the raw attribute when there is none |
| Editor, editing | Updates the raw attribute (inner HTML) | Updates `args.values[locale]` |

- The front end takes the language from `determine_locale()`. With Bogo, that is the language of the URL (`/` and `/en/`).
- An empty string is a translation: it replaces the text of the base language with nothing.
- Only core APIs are used for languages. Bogo extends them, so none of its functions is called.

## In the editor

- **Editing language**: shown in the editor header (`JA`, `EN`), filled when it is not the base language. Click it to open the sidebar and switch. It starts from the language of the user (`get_user_locale()`) and a choice is remembered until that language changes.
- **Make translatable**: a button in the block toolbar. It binds the translatable attributes of the block; pressing it again removes the bindings and discards the translations.
- **Untranslated**: a panel in the sidebar. In the base language it shows a count per language; in another language it lists the blocks without a translation and selects one on click. `id` and `url` are not counted, as they may be the same in every language.

Template parts and synced patterns placed in a template show their translations there, but are edited in their own editor ("Edit original").

## Saving and exporting

Templates, template parts and synced patterns are saved as usual, with `values` in the markup. A pattern expanded into a template keeps its bindings.

When exporting with Create Block Theme, turn **Localize text** off. Turned on, it moves the template into `patterns/*.php` and wraps the texts of the base language in `esc_html_e()`, which doubles up with gettext.

## Limitations

- Translations are not shared: the same text in several places is translated in each place.
- Translation tools such as GlotPress are not involved.
- An attribute takes one binding, so the same attribute cannot also use pattern overrides.
- Attributes that are not bound (image size, link target) are the same in every language.
- Image URLs in `values` are saved as absolute URLs, as WordPress does for the block itself.
- Out of scope: post and page content (left to Bogo), site title and tagline, search.

## Development

Requires Node.js 24, Composer and Docker.

```bash
npm install
composer install
npm run build
npm run wp-env -- start
```

The site runs at http://localhost:8898 (user `admin`, password `password`), with Japanese as the base language and the theme in `tests/themes/mytheme` active. Compare `/` and `/en/` to see the translations.

| Command | What it does |
| --- | --- |
| `npm start` | Builds the editor script in watch mode |
| `npm run test:php` | Runs the PHPUnit tests on wp-env |
| `npm run test:js` | Runs the Vitest tests |
| `composer lint` | Runs PHPCS |
| `npm run lint:js` | Runs ESLint |
| `npm run lint:type` | Runs TypeScript |

### Layout

| Path | Contents |
| --- | --- |
| `block-translation.php`, `includes/` | The plugin: bindings source, languages, translatable attributes |
| `src/` | The editor script: source, language switcher, toolbar button, untranslated panel |
| `tests/themes/mytheme/` | Block theme used for verification |
| `tests/phpunit/` | PHPUnit tests |

## License

GPL-2.0-or-later
