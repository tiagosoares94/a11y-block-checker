# A11y Block Checker

Real-time accessibility feedback inside the block editor: catch missing alt text, broken heading structure and vague links before you hit Publish.

> **Status:** early development. The rule engine and the first two rules are in place. The editor sidebar is next.

## Rules

| Rule                | Severity | What it catches                                         |
| ------------------- | -------- | ------------------------------------------------------- |
| `image-alt`         | error    | Images without alt text that are not marked decorative  |
| `heading-hierarchy` | warning  | Skipped heading levels, such as an H2 followed by an H4 |

## Adding a rule

A rule is a function that receives a block and returns a list of issues. The optional second argument, `{ blocks, index }`, holds every block in reading order and the position of the current one.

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
| `composer lint`     | WordPress Coding Standards |

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).
