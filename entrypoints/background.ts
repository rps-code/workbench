export default defineBackground(() => {

  // Keep alive ping for devtools panel connection
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'PING') {
      sendResponse({ type: 'PONG' })
      return true
    }
  })
})
