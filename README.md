# Jetzt Chrome Revival

**Jetzt** is a lightweight speed reader for Chrome. It presents selected text one focused word at a time and retains the original project’s themes, reader controls, options, and local-only settings.

This branch updates the original Apache-2.0-licensed project for Chrome’s **Manifest V3** extension platform. The detailed technical rationale is in [MIGRATION.md](MIGRATION.md).

![The legacy Jetzt reader](img/screenshot.png)

## Install the development build

1. Download or clone this repository, then open `chrome://extensions` in Chrome.
2. Enable **Developer mode**.
3. Choose **Load unpacked** and select this repository’s root directory—the folder that contains `manifest.json`.
4. Open a normal web page, select text, and either click the Jetzt toolbar button, choose **Speed-read this with Jetzt** from the selection context menu, or use **Alt+S** (macOS: **Control+S**).

Chrome only permits extensions to access local `file://` documents after the user enables **Allow access to file URLs** in the extension’s details page. [1]

## What changed

| Legacy behavior | Revival implementation |
| --- | --- |
| Manifest V2 background script | Manifest V3 extension service worker |
| `browserAction` toolbar button | `action` toolbar button |
| String-based `tabs.executeScript` invocation | A structured message to the existing content script |
| `options_page` | `options_ui` opened in a full tab |
| In-page Alt+S listener | A Chrome command that targets the active page |

Chrome requires Manifest V3 extensions to use a service worker instead of a background page, and V3’s action and scripting APIs replace the relevant legacy APIs. [2] [3]

## Validate and package

The revival needs only Node.js to perform its repository checks. Run `npm run validate` to verify the manifest and reject V2-only activation APIs, then run `npm test` for the same invariant checks. `npm run package` validates and writes an installable ZIP to `dist/`.

## Known boundaries

This build supports standard `http` and `https` pages. Chrome-protected pages, the Chrome Web Store, and documents that disallow content-script injection cannot run the reader. PDF selection depends on the browser viewer; the context-menu path passes Chrome’s selection text when it is available.

## License and attribution

The original project was created by the upstream Jetzt contributors. This revival retains the upstream [Apache License 2.0](LICENSE.md) and [NOTICE](NOTICE.md).

## References

[1]: https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions "Declare permissions — Chrome for Developers"
[2]: https://developer.chrome.com/docs/extensions/develop/migrate/to-service-workers "Migrate to a service worker — Chrome for Developers"
[3]: https://developer.chrome.com/docs/extensions/reference/api/action "chrome.action — Chrome for Developers"
