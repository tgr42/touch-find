chrome.action.onClicked.addListener(async (tab) => {
  const target = { tabId: tab.id };
  try {
    await chrome.scripting.insertCSS({ target, css:
      "::highlight(tf-all){background:#ffe566;color:#000}::highlight(tf-now){background:#ff8a00;color:#000}" });
    await chrome.scripting.executeScript({ target, files: ["find.js"] });
  } catch (e) {
    // Edge blocks extensions on its own pages, the add-ons store and the PDF viewer.
    chrome.action.setBadgeText({ ...target, text: "N/A" });
  }
});

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg !== "getZoom") return;
  chrome.tabs.getZoom(sender.tab.id).then(reply);
  return true;
});

chrome.tabs.onZoomChange.addListener(({ tabId, newZoomFactor }) => {
  // Fails harmlessly on tabs where the bar isn't open.
  chrome.tabs.sendMessage(tabId, { zoom: newZoomFactor }).catch(() => {});
});
