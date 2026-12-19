# Contributing

Thanks for helping make the block editor more accessible. Bug reports, new rules, fixes and translations are all welcome.

## Reporting a bug or suggesting a rule

Open an [issue](https://github.com/tiagosoares94/a11y-block-checker/issues/new/choose) and pick the matching template. For a bug, the blocks involved and the WordPress version help the most. For a new rule, say which WCAG success criterion it covers, if any.

## Setting up

Requires Node 24, Composer and Docker.

```bash
npm install
composer install
npm run build
npm run env start # WordPress at http://localhost:8888 (admin / password)
```

## Making a change

1. Create a branch from `main`, named `feature/…` or `fix/…`.
2. Keep each pull request to one change, and add an entry under `[Unreleased]` in [CHANGELOG.md](CHANGELOG.md).
3. Before opening it, run the same checks as CI:

```bash
npm run lint:js
npm run test:unit
npm run test:e2e
composer lint
```

### Adding a built-in rule

- Add it to `src/rules/` as a function that receives a block and returns a list of issues, and register it in `src/rules/index.js`.
- Add unit tests in `src/rules/__tests__/`, with cases that pass and cases that fail.
- Add a row to the Rules table in the README.
- Add a block that breaks it to the demo post in `playground/demo-post.php`.

### Changing strings

Wrap them with `@wordpress/i18n` and the `a11y-block-checker` text domain, then update the translation files, with `wp-env` running:

```bash
npm run build && npm run i18n:extract
npm run i18n:build
```

## License

By contributing, you agree that your contributions are licensed under GPL-2.0-or-later.
