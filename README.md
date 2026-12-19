# A11y Block Checker

Real-time accessibility feedback inside the block editor: catch missing alt text, broken heading structure and vague links before you hit Publish.

> **Status:** early development. The features below work, but there is no release yet.

## Try it

[Open the demo in WordPress Playground](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/tiagosoares94/a11y-block-checker/main/blueprint.json). It runs in the browser, with nothing to install, and opens a draft with an issue for each rule.

## How it works

Open the **Accessibility** sidebar in the editor to see every issue in the post, grouped into errors and warnings. The list updates as you edit, and choosing an issue selects its block. Images without alternative text can be described, or marked as decorative, right from the sidebar.

While the sidebar is open, blocks with issues are outlined in the editor: dashed for errors, dotted for warnings. A selected block with issues also gets a toolbar button that opens the sidebar.

The same list appears in the panel shown before publishing. It opens by itself when there are errors.

Content from synced patterns is checked too, in reading order. Since it cannot be edited from the post, its issues point to the pattern block and ask to edit the original pattern.

### Blocking publication

Under **Settings > Accessibility Checker**, administrators can block publishing while a post has errors. It is off by default.

- Warnings never block.
- Drafts can always be saved, and posts already published or scheduled can always be updated.
- Contributors can still submit a post for review. It is blocked when someone tries to publish it.
- It applies to the block editor only: the REST API, WP-CLI and Quick Edit are not checked.

Requires WordPress 7.1 or later, the first version where images can be marked as decorative.

## Rules

| Rule                | Severity | What it catches                                                     |
| ------------------- | -------- | ------------------------------------------------------------------- |
| `image-alt`         | error    | Images without alt text that are not marked decorative              |
| `heading-hierarchy` | warning  | Skipped heading levels, such as an H2 followed by an H4             |
| `multiple-h1`       | warning  | H1 headings in the content, since the post title is the H1          |
| `link-name`         | error    | Links and buttons with no text for screen readers                   |
| `generic-link-text` | warning  | Link text such as "click here" or "read more"                       |
| `color-contrast`    | error    | Paragraph and Button text with custom colors below WCAG AA contrast |

Contrast is measured on the colors the editor renders, so colors inherited from parent blocks or from the theme count too. Text needs 4.5:1, or 3:1 when large. Gradients and background images are skipped, since they have no single color to measure.

## Adding a rule

A rule is a function that receives a block and returns a list of issues. The optional second argument, `{ blocks, index, styles }`, holds every block in reading order, the position of the current one and, in the editor, the rendered colors and font of blocks with custom colors.

```js
import { addFilter } from '@wordpress/hooks';

const noEmptyQuotes = ( { name, clientId, innerBlocks } ) =>
	name === 'core/quote' && innerBlocks.length === 0
		? [
				{
					ruleId: 'my-plugin/no-empty-quotes',
					severity: 'warning',
					message: 'Quote is empty.',
					clientId,
				},
			]
		: [];

addFilter( 'a11yChecker.rules', 'my-plugin/no-empty-quotes', ( rules ) => [
	...rules,
	noEmptyQuotes,
] );
```

An issue can also name an inline fix that the sidebar shows under it, with the optional `fix` property. The built-in fixes are `image-alt`, which asks for alternative text, and `remove-empty-links`.

### Generic link texts in other languages

`generic-link-text` knows English and Portuguese phrases. Add others with the `a11yChecker.genericLinkTexts` filter. Case and surrounding punctuation are ignored.

```js
addFilter( 'a11yChecker.genericLinkTexts', 'my-plugin/spanish', ( texts ) => [
	...texts,
	'haga clic aquí',
	'leer más',
] );
```

## Reading issues from another plugin

The issues of the current post live in the `a11y-block-checker` data store and stay up to date while editing.

```js
import { select } from '@wordpress/data';

select( 'a11y-block-checker' ).getIssues(); // Every issue, in reading order.
select( 'a11y-block-checker' ).getBlockIssues( clientId ); // Issues of one block.
```

## Development

Requires Node 24, Composer and Docker.

```bash
npm install
composer install
npm run build
npm run env start   # WordPress at http://localhost:8888 (admin / password)
```

| Command             | Purpose                    |
| ------------------- | -------------------------- |
| `npm start`         | Rebuild on change          |
| `npm run test:unit` | Vitest                     |
| `npm run lint:js`   | ESLint                     |
| `npm run test:e2e`  | Playwright, against wp-env |
| `composer lint`     | WordPress Coding Standards |

### Playground demo

`blueprint.json` sets up the demo and `playground/` holds its content. On every push to `main`, a workflow compiles the plugin and publishes it to the `playground` branch, where the blueprint installs it from.

### Translations

The plugin ships in English and Brazilian Portuguese. Translations live in `languages/` as `.po` files, and the files WordPress loads are generated from them. Both commands need wp-env running.

```bash
npm run build && npm run i18n:extract   # After changing strings: updates the .pot and .po files
npm run i18n:build                      # After translating: generates the files WordPress loads
```

Strings are extracted from `build/`, since WordPress finds script translations by the path of the compiled file.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).
