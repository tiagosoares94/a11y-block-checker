# Changelog

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [1.0.0] - 2026-12-22

### Added

- `readme.txt` for the WordPress.org plugin directory, included in the release zip.

## [0.1.0] - 2026-12-19

### Added

- Editor sidebar that lists issues by severity and selects the block behind each one.
- Add alternative text, or mark an image as decorative, from the sidebar.
- Rule engine with the `a11yChecker.rules` filter.
- Image alternative text rule.
- Heading hierarchy rule.
- Rules for H1 headings in the content, links and buttons without accessible text, and generic link text.
- `a11yChecker.genericLinkTexts` filter, to add generic link texts in more languages.
- Remove empty links from the sidebar, since they cannot be selected in the editor.
- Optional `fix` property on issues, to offer an inline fix in the sidebar.
- Color contrast rule for Paragraph and Button blocks with custom colors, measured on the rendered colors.
- Outlines on blocks with issues while the sidebar is open, and a toolbar button that opens it.
- `a11y-block-checker` data store with the issues of the current post.
- Accessibility section in the pre-publish panel, open by default when there are errors.
- Settings page, with an option to block publishing while a post has accessibility errors.
- Brazilian Portuguese translation.
- Live demo in WordPress Playground.

### Fixed

- Content inside synced patterns was not checked.

### Changed

- Typing stays responsive in long posts with the sidebar open: links are parsed once per block change, and only changed issues render again.

[Unreleased]: https://github.com/tiagosoares94/a11y-block-checker/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/tiagosoares94/a11y-block-checker/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/tiagosoares94/a11y-block-checker/releases/tag/v0.1.0
