export default defineBackground(() => {
  console.log('[Workbench] Background service worker started.')

  // Keep alive ping for devtools panel connection
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'PING') {
      sendResponse({ type: 'PONG' })
      return true
    }
  })
})
