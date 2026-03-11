export function useContentBridge() {
  async function sendToContent(message: Record<string, unknown>) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (!tab?.id) return
    await chrome.tabs.sendMessage(tab.id, message)
  }

  return { sendToContent }
}
