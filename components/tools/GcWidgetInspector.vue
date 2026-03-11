<template>
  <div class="flex flex-col gap-5 h-full">
    <div class="flex items-center gap-3">
      <button
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-tool text-xs font-semibold border cursor-pointer transition-all whitespace-nowrap"
        :class="
          overlayActive
            ? 'bg-red-900/60 border-red-500/40 text-red-300 hover:bg-red-800/80 hover:border-red-500/60'
            : 'bg-blue-600/85 border-sky-400/50 text-sky-100 shadow-[0_0_10px_rgba(56,189,248,0.15)] hover:bg-blue-600 hover:border-sky-400/80 hover:shadow-[0_0_16px_rgba(56,189,248,0.25)]'
        "
        @click="toggleOverlay"
      >
        {{ overlayActive ? 'Disable Overlays' : 'Enable Overlays' }}
      </button>
      <div
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide border"
        :class="
          overlayActive
            ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400'
            : 'bg-slate-500/10 border-slate-500/25 text-bp-muted'
        "
      >
        <span
          class="w-1.5 h-1.5 rounded-full bg-current"
          :class="overlayActive ? 'animate-pulse' : ''"
        />
        <span>{{ overlayActive ? 'Active' : 'Inactive' }}</span>
      </div>
    </div>

    <div class="bp-sep" />

    <div class="flex items-center gap-3">
      <button
        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-tool text-xs font-medium border cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-blue-600/15 border-blue-600/40 text-bp-accent hover:bg-blue-600/25"
        :disabled="scanning"
        @click="scan"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          class="w-3.5 h-3.5"
          :class="scanning ? 'animate-spin' : ''"
        >
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-.01-7.49" />
        </svg>
        {{ scanning ? 'Scanning…' : 'Scan Widgets' }}
      </button>
      <span
        v-if="scanned && widgets.length"
        class="font-mono text-[10px] text-bp-muted"
      >
        {{ widgets.length }} widget{{ widgets.length !== 1 ? 's' : '' }}
      </span>
    </div>

    <div
      v-if="!scanned"
      class="flex items-center gap-3.5 px-4 py-4 rounded-panel border border-dashed border-bp-border text-xs text-bp-muted leading-relaxed"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        class="w-6 h-6 shrink-0 opacity-40"
      >
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="2"
        />
        <path d="M3 9h18M9 21V9" />
      </svg>
      <p>
        Click <strong class="text-bp-text">Scan Widgets</strong> to discover all Gamechanger widgets on the current page. Enabling overlays also triggers a scan automatically.
      </p>
    </div>

    <div
      v-else-if="containerError"
      class="flex items-center gap-3.5 px-4 py-4 rounded-panel border border-dashed border-red-500/30 bg-red-500/5 text-xs text-red-400/80 leading-relaxed"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        class="w-6 h-6 shrink-0 opacity-60"
      >
        <circle
          cx="12"
          cy="12"
          r="10"
        />
        <line
          x1="12"
          y1="8"
          x2="12"
          y2="12"
        />
        <line
          x1="12"
          y1="16"
          x2="12.01"
          y2="16"
        />
      </svg>
      <p>
        No <code class="font-mono text-red-300">@container/page</code> element found on this page. This tool is designed for Gamechanger pages.
      </p>
    </div>

    <div
      v-else-if="scanned && !widgets.length"
      class="flex items-center gap-3.5 px-4 py-4 rounded-panel border border-dashed border-bp-border text-xs text-bp-muted leading-relaxed"
    >
      <p>
        Container found but no children have a <code class="font-mono text-bp-accent/70">widgettype</code> attribute.
      </p>
    </div>

    <div
      v-else
      class="flex flex-col gap-2 overflow-y-auto flex-1"
    >
      <div
        v-for="w in widgets"
        :key="w.index"
        class="flex flex-col rounded-panel border border-bp-border bg-bp-surface overflow-hidden hover:border-blue-600/50 hover:bg-bp-raised transition-colors cursor-pointer group"
        @click="inspectWidget(w)"
      >
        <div class="flex items-start justify-between gap-2 px-3 pt-3 pb-2">
          <div class="flex flex-col gap-1 min-w-0">
            <span class="font-mono text-[11px] font-bold text-bp-accent tracking-wide truncate">
              {{ w.widgettype }}
            </span>
            <span
              v-if="w.vue?.name"
              class="text-[10px] text-violet-400/80 font-mono"
            >
              ⬡ {{ w.vue.name }}
            </span>
          </div>
          <div class="flex flex-col items-end gap-1 shrink-0">
            <span class="font-mono text-[9px] text-bp-muted whitespace-nowrap">
              {{ w.rect.w }}×{{ w.rect.h }}
            </span>
            <span class="font-mono text-[9px] text-bp-dim whitespace-nowrap">
              {{ w.tag }}<span
                v-if="w.id"
                class="text-bp-muted"
              >#{{ w.id }}</span>
            </span>
          </div>
        </div>

        <template v-if="hasExtras(w)">
          <div class="h-px bg-bp-border mx-3" />
          <div class="flex flex-col gap-0.5 px-3 py-2">
            <div
              v-for="[k, v] in attrEntries(w)"
              :key="k"
              class="flex gap-2 text-[10px] font-mono"
            >
              <span
                class="shrink-0"
                :class="k.startsWith('data-') ? 'text-amber-400/80' : 'text-violet-400/80'"
              >
                {{ k }}:
              </span>
              <span class="text-bp-muted truncate">{{ truncate(String(v), 60) }}</span>
            </div>
          </div>
        </template>

        <template v-if="w.vue && hasProps(w.vue.props)">
          <div class="h-px bg-bp-border mx-3" />
          <div class="flex flex-col gap-0.5 px-3 py-2">
            <div class="text-[8px] font-semibold tracking-widest uppercase text-bp-dim mb-1">Props</div>
            <div
              v-for="[k, v] in Object.entries(w.vue.props).slice(0, 8)"
              :key="k"
              class="flex gap-2 text-[10px] font-mono"
            >
              <span class="text-violet-400/80 shrink-0">{{ k }}:</span>
              <span class="text-bp-muted truncate">{{ truncate(serialize(v), 55) }}</span>
            </div>
            <div
              v-if="Object.keys(w.vue.props).length > 8"
              class="text-[9px] text-bp-dim mt-0.5"
            >
              +{{ Object.keys(w.vue.props).length - 8 }} more…
            </div>
          </div>
        </template>

        <template v-if="w.vue?.emits?.length">
          <div class="h-px bg-bp-border mx-3" />
          <div class="px-3 py-2">
            <div class="text-[8px] font-semibold tracking-widest uppercase text-bp-dim mb-1">Emits</div>
            <div class="flex flex-wrap gap-1">
              <span
                v-for="e in w.vue.emits"
                :key="e"
                class="font-mono text-[9px] px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-500/20 text-sky-400/70"
              >
                @{{ e }}
              </span>
            </div>
          </div>
        </template>

        <div class="flex justify-end px-3 pb-2.5 pt-1">
          <span class="text-[9px] text-bp-dim group-hover:text-bp-accent transition-colors font-mono">
            Inspect in DevTools ↗
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { useToolRegistry } from '../../composables/useToolRegistry'

  interface VueInfo {
    name: string | null
    props: Record<string, unknown>
    emits: string[] | null
  }

  interface WidgetItem {
    index: number
    widgettype: string
    tag: string
    id: string | null
    attrs: Record<string, string>
    vue: VueInfo | null
    rect: { x: number; y: number; w: number; h: number }
  }

  const { setToolRunning } = useToolRegistry()
  const overlayActive = ref(false)
  const scanning = ref(false)
  const scanned = ref(false)
  const containerError = ref(false)
  const widgets = ref<WidgetItem[]>([])

  async function sendToContent(message: Record<string, unknown>) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (!tab?.id) return
    await chrome.tabs.sendMessage(tab.id, message)
  }

  async function toggleOverlay() {
    overlayActive.value = !overlayActive.value
    setToolRunning('gc-widget-inspector', overlayActive.value)
    await sendToContent({ type: 'GC_OVERLAY_TOGGLE' })
    if (overlayActive.value) await scan()
  }

  async function scan() {
    scanning.value = true
    containerError.value = false

    const script = `(function() {
      try {
        const container = document.querySelector('.' + CSS.escape('@container/page'))
        if (!container) return JSON.stringify({ error: 'notFound' })
        const all = Array.from(container.querySelectorAll('[widgettype]'))
        const widgets = all.map((el, i) => {
          const obj = { index: i, widgettype: el.getAttribute('widgettype'), tag: el.tagName.toLowerCase(), id: el.id || null, attrs: {}, vue: null, rect: null }
          for (const a of el.getAttributeNames()) { if (a !== 'class') obj.attrs[a] = el.getAttribute(a) }
          try {
            const vc = el.__vueParentComponent
            if (vc) {
              obj.vue = { name: vc.type?.name || vc.type?.__name || null, props: {}, emits: null }
              const p = vc.props
              if (p && typeof p === 'object') {
                for (const [k, v] of Object.entries(p)) {
                  try { obj.vue.props[k] = typeof v === 'object' && v !== null ? JSON.parse(JSON.stringify(v)) : v } catch { obj.vue.props[k] = '[complex]' }
                }
              }
              const emits = vc.type?.emits
              if (emits) obj.vue.emits = Array.isArray(emits) ? emits : Object.keys(emits)
            }
          } catch {}
          const r = el.getBoundingClientRect()
          obj.rect = { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
          return obj
        })
        return JSON.stringify({ widgets })
      } catch(e) { return JSON.stringify({ error: String(e) }) }
    })()`

    chrome.devtools.inspectedWindow.eval(script, (result: string | null, err: unknown) => {
      scanning.value = false
      scanned.value = true
      if (err || !result) return
      try {
        const parsed = JSON.parse(result as string) as { widgets?: WidgetItem[]; error?: string }
        if (parsed.error === 'notFound') {
          containerError.value = true
          return
        }
        widgets.value = parsed.widgets ?? []
      } catch {}
    })
  }

  function inspectWidget(w: WidgetItem) {
    const script = `(function() {
      const c = document.querySelector('.' + CSS.escape('@container/page'))
      if (c) inspect(c.querySelectorAll('[widgettype]')[${w.index}])
    })()`
    chrome.devtools.inspectedWindow.eval(script, () => {})
  }

  function attrEntries(w: WidgetItem) {
    return Object.entries(w.attrs).filter(([k]) => k !== 'widgettype')
  }

  function hasExtras(w: WidgetItem) {
    return attrEntries(w).length > 0
  }

  function hasProps(props: Record<string, unknown>) {
    return Object.keys(props).length > 0
  }

  function serialize(v: unknown): string {
    if (v === null) return 'null'
    if (v === undefined) return 'undefined'
    if (typeof v !== 'object') return String(v)
    try {
      const s = JSON.stringify(v)
      return s ?? '(complex)'
    } catch {
      return '(not serializable)'
    }
  }

  function truncate(s: string, len: number) {
    return s.length > len ? s.slice(0, len) + '…' : s
  }
</script>
