// background.js - Service Worker for the NAS Extension

chrome.runtime.onInstalled.addListener(() => {
  console.log("NAS Fast Connect Extension Installed");
});

// Since the extension now acts as a multi-profile Hub and relies on content.js 
// for intelligent form detection, the background script is kept minimal.
// It can be used later for cross-origin API calls if a specific NAS requires it.
