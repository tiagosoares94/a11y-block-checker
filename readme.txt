=== A11y Block Checker ===
Contributors: tsoares2
Tags: accessibility, a11y, block editor, alt text, wcag
Requires at least: 7.1
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Real-time accessibility feedback in the block editor: catch missing alt text, broken heading structure and vague links before you hit Publish.

== Description ==

Most accessibility checkers scan a page after it is published, and their reports reach a developer, not the person who wrote the post. Missing alt text, skipped headings and "click here" links are content problems, so A11y Block Checker points them out to the author while they write, next to the block that has them, and lets them fix most of them without leaving the editor.

[Try the live demo](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/tiagosoares94/a11y-block-checker/main/blueprint.json) in WordPress Playground: it opens a draft with an issue for each rule.

= Features =

* **Checks as you type.** Everything runs in the editor, with no external scan or service.
* **Points to the block.** Choosing an issue in the Accessibility sidebar selects its block. While the sidebar is open, blocks with issues are outlined.
* **Fixes in place.** Describe an image, mark it as decorative or remove an empty link right from the list.
* **A last check before publishing.** The same list appears in the pre-publish panel, which opens by itself when there are errors.
* **Optional publishing lock.** Administrators can keep posts with errors from being published. Drafts can always be saved.
* **Covers synced patterns.** Their content is checked in reading order with the rest of the post.
* **Extensible.** Other plugins can add their own rules and read the issues of the current post.

= Rules =

* **Image alternative text** (error): images without alt text that are not marked as decorative.
* **Heading hierarchy** (warning): skipped heading levels, such as an H2 followed by an H4.
* **H1 in the content** (warning): the post title is already the main heading.
* **Link and button text** (error): links and buttons with no text for screen readers.
* **Generic link text** (warning): link text such as "click here" or "read more", in English and Portuguese.
* **Color contrast** (error): Paragraph and Button text with custom colors below WCAG AA contrast.

= Privacy =

The plugin does not send data anywhere, does not use cookies and does not track anything. All checks run in the browser while the editor is open.

= Contributing =

Development happens on [GitHub](https://github.com/tiagosoares94/a11y-block-checker), where bugs, rule ideas and translations are welcome. The README there explains how to add a rule from another plugin.

== Installation ==

1. Install the plugin from **Plugins > Add New Plugin**, or upload its zip there.
2. Activate it.
3. In the block editor, open the **Accessibility** sidebar from the toolbar or the Options menu.

To block publishing while a post has errors, go to **Settings > Accessibility Checker**.

== Frequently Asked Questions ==

= Why does it require WordPress 7.1? =

WordPress 7.1 lets images be marked as decorative. The plugin relies on it to tell decorative images apart from images that are missing a description.

= Does it check posts that are already published? =

It checks any post open in the block editor. It does not scan the site in the background.

= Does the publishing lock work everywhere? =

It applies to the block editor only. Posts published through the REST API, WP-CLI or Quick Edit are not checked. Posts already published or scheduled can always be updated, and contributors can still submit a post for review.

= Does it replace an accessibility audit? =

No. Automated checks catch common problems, but not all of them. Whether alt text describes an image well, or whether a page makes sense with a keyboard or a screen reader, still needs a person.

= Can I add my own rules? =

Yes. A rule is a JavaScript function that receives a block and returns its issues, added with the `a11yChecker.rules` filter. See the README on GitHub for an example.

== Screenshots ==

1. The Accessibility sidebar lists errors and warnings, outlines the blocks behind them and lets you describe an image without leaving it.
2. The pre-publish panel shows the same issues. With the publishing lock on, a post with errors cannot be published.
3. The settings page, where administrators turn on the publishing lock.

== Changelog ==

= 1.0.0 =
* First release on WordPress.org.

= 0.1.0 =
* First release, with six rules, the Accessibility sidebar, the pre-publish panel, the publishing lock and a Brazilian Portuguese translation.
