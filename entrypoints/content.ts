import { RulersController } from '../composables/rulers'
import { TailwindInspectorController } from '../composables/tailwindInspector'

export default defineContentScript({
  matches: ['<all_urls>'],
  cssInjectionMode: 'ui',

  async main(_ctx) {
    const rulers = new RulersController()
    const inspector = new TailwindInspectorController()

    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      switch (message.type) {
        case 'RULERS_TOGGLE':
          rulers.toggle()
          sendResponse({ ok: true })
          break

        case 'RULERS_ADD':
          rulers.addRuler(message.axis)
          sendResponse({ ok: true })
          break

        case 'RULERS_CLEAR':
          rulers.clearAll()
          sendResponse({ ok: true })
          break

        case 'INSPECTOR_TOGGLE':
          inspector.toggle()
          sendResponse({ ok: true })
          break

        case 'INSPECTOR_OFF':
          inspector.disable()
          sendResponse({ ok: true })
          break
      }
      return true
    })
  }
})
