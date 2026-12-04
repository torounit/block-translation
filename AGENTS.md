# AGENTS.md

Technical verification of translating block theme strings with a Block Bindings source (`block-translation/i18n`).

## Layout

- `block-translation.php`, `includes/`: the plugin (bindings source, editor assets).
- `src/`: editor script (TypeScript, built to `build/`).
- `tests/themes/mytheme/`: block theme used for verification.
- `tests/phpunit/`: PHPUnit tests that run on wp-env.

## Commands

Never run `npx wp-env`. Use `npm run wp-env -- <args>`.

```bash
npm install              # Install JS dependencies
composer install         # Install PHP dependencies
npm run build            # Production build → build/
npm start                # Development watch mode
npm run wp-env -- start  # Start WordPress (base language ja, Bogo, Create Block Theme)
npm run test:php         # Run PHPUnit tests on wp-env
npm run test:js          # Run Vitest tests
composer lint            # Run PHPCS (uses phpcs.xml.dist)
npm run lint:js          # ESLint
npm run lint:type        # TypeScript
```

## Coding Standards

Follows WordPress Coding Standards (see `phpcs.xml.dist`). Namespaces and class names use underscore-separated capitalized words (e.g. `Block_Translation\Bindings_Source`), not PascalCase.
