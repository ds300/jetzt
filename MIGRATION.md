# Jetzt Chrome Revival — Manifest V3 Migration Plan

This local working copy is a compatibility revival of the Apache-2.0-licensed upstream project. The goal is to preserve **selection reading, toolbar activation, context-menu activation, options, themes, and local configuration**, while making the extension installable in current Chrome as a Manifest V3 package.

## Audit Result

The upstream `manifest.json` is Manifest V2 and declares a non-persistent background page, `browser_action`, and `tabs.executeScript`. Its content script is statically injected into `http`, `https`, and `file` documents and exposes the page-local `window.jetzt` controller. User settings already use `chrome.storage.local` when installed as an extension. The legacy options page bundles AngularJS 1.x and relies on `chrome.fontSettings`.

## Required Platform Changes

| Legacy responsibility | Modern design | Reason |
| --- | --- | --- |
| `manifest_version: 2` | `manifest_version: 3` | Current Chrome extensions use Manifest V3. [1] |
| `background.scripts` + `persistent: false` | `background.service_worker` | V3 replaces background pages with service workers. [2] |
| `chrome.browserAction` | `chrome.action` + manifest `action` | The V3 toolbar API is `chrome.action`. [3] |
| `chrome.tabs.executeScript({ code })` | `chrome.tabs.sendMessage` to the preloaded content script | V3’s scripting API does not execute runtime JavaScript strings; the existing static content script can receive a narrowly defined command instead. [4] |
| Toolbar/context-menu request | `chrome.runtime.sendMessage` and `chrome.runtime.onMessage` | Content scripts are intentionally limited to selected extension APIs and communicate with the service worker through messaging. [5] |
| Context menu creation at worker evaluation | Menu registration inside `runtime.onInstalled`; click listener at top level | Service-worker listeners must be registered synchronously, and extension installation is the appropriate time to create static menus. [2] [6] |
| `activeTab` | Removed from initial scope | A statically injected content script needs its match patterns; action and menu commands are passed to the resident script. This avoids an unnecessary API permission. [5] |
| `fontSettings` permissions and option | Retained for the existing font picker | The options UI currently exposes Chrome font choices and therefore keeps the required permission. |

## Permission Design

The maintained build will request only `contextMenus`, `storage`, and `fontSettings`. It retains `http://*/*` and `https://*/*` content-script match patterns so that readers can invoke Jetzt on ordinary web pages. File URL functionality remains opt-in at Chrome’s extension-details page; Chrome does not grant it solely by declaring the match pattern. [7]

The default build will execute in the **top-level frame only**. This reduces duplicate overlays in embedded readers and avoids ambiguous toolbar behavior. A later, explicitly scoped enhancement can reintroduce frame support through user-focused targeting if needed.

## Message Contract

The service worker sends a single, structured command to the target content script:

```js
{ type: "jetzt/start", selectionText?: "…" }
```

The content script validates that the message type is known. If `selectionText` is present, it initiates that exact string; otherwise it uses the current document selection or falls back to the existing element-selection flow. No remote code or arbitrary JavaScript string is executed.

## Compatibility Boundaries

The initial release supports normal `http` and `https` pages, and optional local `file` documents after the user enables “Allow access to file URLs.” Chrome-protected URLs, the Chrome Web Store, most PDF-viewer contexts, and pages that prohibit extension content-script injection remain outside the reliable support scope. The context-menu path preserves the selection text provided by Chrome for cases where `window.getSelection()` is unavailable.

## Validation Gates

| Gate | Evidence required |
| --- | --- |
| Package integrity | `manifest.json` parses and contains no V2-only keys. |
| Installability | Current Chromium accepts the unpacked folder without a manifest error. |
| Toolbar activation | Clicking the action starts reader mode from a visible text selection. |
| Context-menu activation | “Speed-read this with Jetzt” starts reader mode with the supplied selection text. |
| Options compatibility | The options page opens, saves a changed speed setting, and restores it after reload. |
| Security review | No `eval`, remotely hosted code, or string-based script execution is present in the V3 path. |

## Sources

[1]: https://developer.chrome.com/docs/extensions/develop/migrate "Migrate to Manifest V3 — Chrome for Developers"
[2]: https://developer.chrome.com/docs/extensions/develop/migrate/to-service-workers "Replacing background or event pages with a service worker — Chrome for Developers"
[3]: https://developer.chrome.com/docs/extensions/reference/api/action "chrome.action — Chrome for Developers"
[4]: https://developer.chrome.com/docs/extensions/reference/api/scripting "chrome.scripting — Chrome for Developers"
[5]: https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts "Content scripts — Chrome for Developers"
[6]: https://developer.chrome.com/docs/extensions/reference/api/contextMenus "chrome.contextMenus — Chrome for Developers"
[7]: https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions "Declare permissions — Chrome for Developers"

