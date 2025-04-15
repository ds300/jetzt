chrome.action.onClicked.addListener(function(tab) {
  console.log('Speed-reading in ' + tab.url);
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    function: () => {
      // My adapted function to manifest V3
      chrome.runtime.sendMessage({ action: 'select', text: info.selectionText });
    }
  });
});

chrome.contextMenus.create({
	"id": "jetztMenu"
	,"title": "Speed-read this with Jetzt"
	,"contexts": [
		"selection"
	]
});

chrome.contextMenus.onClicked.addListener(function(data) {
  if (data.menuItemId == 'jetztMenu') {
    // window.getSelection() doesn't work with PDFs
    // data.selectionText is the workaround
    chrome.tabs.executeScript(null,{
        code: data.selectionText ? 'window.jetzt.select(' + JSON.stringify(data) + ')' : 'window.jetzt.select()'
    });
  }
});
