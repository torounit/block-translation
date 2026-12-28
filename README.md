# Block Translation

![Switching the editing language in the Site Editor, translating blocks in place, and viewing the result on the front end](block-translation.gif)

> [!WARNING]
> This is a proof of concept, not a released plugin. It exists to check whether the approach works, and it is not meant for production sites. It was verified on WordPress 7.3-alpha with [Bogo](https://wordpress.org/plugins/bogo/) 3.9.3 and [Create Block Theme](https://wordpress.org/plugins/create-block-theme/) 2.10.2.

Translates the texts of a block theme (templates, template parts and patterns) per language, in the Site Editor.

## How it works

Saving a template in the Site Editor expands its patterns and fixes their texts in the language of that moment, so a theme translated with gettext loses its other languages there. This plugin keeps the translations in the block markup instead.

1. A block is bound to a [Block Bindings](https://developer.wordpress.org/block-editor/reference-guides/block-api/block-bindings/) source named `block-translation/i18n`. The binding holds the translations, keyed by locale.
2. On the front end, WordPress asks the source for a value while rendering the block. The source returns the translation for the current locale, and WordPress puts it into the HTML. When there is no translation, the source returns nothing and the HTML of the base language is left as it is.
3. In the editor, the same source reads and writes either the block itself or the translation of the binding, depending on the language being edited.

As the translations are part of the markup, saving a template and exporting the theme work as usual. No `.po` / `.mo` files and no extra database tables are involved. A multilingual plugin such as Bogo only has to decide the locale of the page.

## Markup

A translatable block is a regular block with `metadata.bindings`. Removing the bindings turns it back into a regular block.

- **Inner HTML**: the text of the base language (the site language).
- **`args.values`**: the texts of the other languages, keyed by locale. Only the languages that have a translation are listed.
- **`args`**: optional. A block that was just made translatable has none.

```html
<!-- wp:heading {"level":1,"metadata":{"bindings":{"content":{"source":"block-translation/i18n","args":{"values":{"ja":"美しいものをつくろう"}}}}}} -->
<h1 class="wp-block-heading">Make something beautiful</h1>
<!-- /wp:heading -->
```

An image binds `id` together with `url`, so that the class and the `srcset` are those of the image of each language:

```html
<!-- wp:image {"id":7,"sizeSlug":"full","metadata":{"bindings":{
  "id":{"source":"block-translation/i18n","args":{"values":{"ja":8}}},
  "url":{"source":"block-translation/i18n","args":{"values":{"ja":"https://example.com/hero-ja.png"}}},
  "alt":{"source":"block-translation/i18n","args":{"values":{"ja":"作業スペース"}}}
}}} -->
<figure class="wp-block-image size-full"><img src="https://example.com/hero.png" alt="Workspace" class="wp-image-7"/></figure>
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

### How values are resolved

| Where | Base language | Other languages |
| --- | --- | --- |
| Front end | The markup is kept | `values[locale]`, or the markup when there is none |
| Editor, display | The raw attribute | `values[locale]`, or the raw attribute when there is none |
| Editor, editing | Updates the raw attribute (inner HTML) | Updates `args.values[locale]` |

- The front end takes the language from `determine_locale()`. With Bogo, that is the language of the URL.
- An empty string is a translation: it replaces the text of the base language with nothing.

## In the editor

- **Editing language**: shown in the editor header (`EN`, `JA`). Click it to open the sidebar and switch. It starts from the language of the user.
- **Make translatable**: a button in the block toolbar. Pressing it again removes the bindings and discards the translations.
- **Untranslated**: a panel in the sidebar that lists the blocks without a translation.

When exporting with Create Block Theme, turn **Localize text** off, as it doubles up with gettext.

## Limitations

- Translations are not shared: the same text in several places is translated in each place.
- Translation tools such as GlotPress are not involved.
- An attribute takes one binding, so it cannot also use pattern overrides.
- Attributes that are not bound (image size, link target) are the same in every language.

## Development

```bash
npm install && composer install && npm run build
npm run wp-env -- start
```

The site runs at http://localhost:8898 (user `admin`, password `password`). See [AGENTS.md](AGENTS.md) for the other commands.

## License

GPL-2.0-or-later
