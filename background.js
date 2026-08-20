/*
 * Manifest V3 service worker.
 * Extension actions are passed to the statically registered content script;
 * this avoids Manifest V2's string-based script-injection API entirely.
 */

var MENU_ID = "jetztMenu";

function startReader(tab, selectionText, frameId) {
  if (!tab || typeof tab.id !== "number") {
    return;
  }

  var options = typeof frameId === "number" ? {frameId: frameId} : undefined;
  chrome.tabs.sendMessage(
    tab.id,
    {type: "jetzt/start", selectionText: selectionText},
    options
  ).catch(function (error) {
    // Chrome pages and unsupported documents do not host content scripts.
    console.warn("Jetzt cannot start on this page:", error.message);
  });
}

chrome.runtime.onInstalled.addListener(function () {
  chrome.contextMenus.removeAll(function () {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: "Speed-read this with Jetzt",
      contexts: ["selection"]
    });
  });
});

chrome.action.onClicked.addListener(function (tab) {
  startReader(tab);
});

chrome.contextMenus.onClicked.addListener(function (info, tab) {
  if (info.menuItemId !== MENU_ID) {
    return;
  }

  // selectionText is retained because window.getSelection() is unreliable in PDFs.
  startReader(tab, info.selectionText || "", info.frameId);
});

chrome.commands.onCommand.addListener(function (command) {
  if (command !== "toggle-reader") {
    return;
  }

  chrome.tabs.query({active: true, currentWindow: true}, function (tabs) {
    startReader(tabs[0]);
  });
});
