import { defineConfig } from 'wxt'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  extensionApi: 'chrome',
  manifestVersion: 3,
  modules: ['@wxt-dev/module-vue'],
  vite: () => ({
    plugins: [tailwindcss()]
  }),
  manifest: {
    name: 'Workbench',
    short_name: 'Workbench',
    description: 'A swiss-army knife DevTools extension for web developers — rulers, Tailwind inspector, and more.',
    version: '1.0.0',
    author: { email: 'Karl' },
    icons: {
      '16': 'icon/16.png',
      '32': 'icon/32.png',
      '48': 'icon/48.png',
      '128': 'icon/128.png'
    },
    permissions: ['activeTab', 'scripting', 'storage', 'tabs', 'contextMenus'],
    devtools_page: 'devtools.html'
  }
})
