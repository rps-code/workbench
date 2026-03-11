<template>
  <div class="flex flex-col gap-6 py-2">
    <div class="flex items-center gap-3">
      <button
        class="inline-flex items-center px-3.5 py-1.5 rounded-tool text-xs font-semibold border cursor-pointer transition-all whitespace-nowrap"
        :class="
          enabled
            ? 'bg-red-900/60 border-red-500/40 text-red-300 hover:bg-red-800/80 hover:border-red-500/60'
            : 'bg-blue-600/85 border-sky-400/50 text-sky-100 shadow-[0_0_10px_rgba(56,189,248,0.15)] hover:bg-blue-600 hover:border-sky-400/80 hover:shadow-[0_0_16px_rgba(56,189,248,0.25)]'
        "
        @click="toggle"
      >
        {{ enabled ? 'Stop Inspecting' : 'Start Inspecting' }}
      </button>
      <div
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide border"
        :class="
          enabled
            ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400'
            : 'bg-slate-500/10 border-slate-500/25 text-bp-muted'
        "
      >
        <span
          class="w-1.5 h-1.5 rounded-full bg-current"
          :class="enabled ? 'animate-pulse' : ''"
        />
        <span>{{ enabled ? 'Inspecting' : 'Inactive' }}</span>
      </div>
    </div>

    <div class="bp-sep" />

    <div
      v-if="!enabled"
      class="flex items-center gap-3.5 px-4 py-4 rounded-panel border border-dashed border-bp-border text-xs text-bp-muted leading-relaxed"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        class="w-7 h-7 shrink-0 opacity-45"
      >
        <circle
          cx="11"
          cy="11"
          r="8"
        />
        <line
          x1="21"
          y1="21"
          x2="16.65"
          y2="16.65"
        />
      </svg>
      <p>Hover over any element on the page to inspect its Tailwind classes.</p>
    </div>

    <div
      v-else
      class="flex items-center gap-3.5 px-4 py-4 rounded-panel border border-dashed border-sky-400/30 bg-sky-400/4 text-xs text-sky-400/85 leading-relaxed hint-active"
    >
      <p>Move your cursor over elements. A floating tooltip shows all classes grouped by category with computed values.</p>
    </div>

    <div class="bp-sep" />

    <div>
      <div class="text-[10px] font-semibold tracking-[0.08em] uppercase text-bp-muted mb-2.5">Category colours</div>
      <div class="flex flex-wrap gap-2">
        <div
          v-for="item in LEGEND"
          :key="item.label"
          class="flex items-center gap-1.5 text-[11px] text-bp-muted"
        >
          <span
            class="w-2.5 h-2.5 rounded-sm shrink-0"
            :style="{ background: item.color }"
          />
          <span>{{ item.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { useToolRegistry } from '../../composables/useToolRegistry'

  const { setToolRunning } = useToolRegistry()
  const enabled = ref(false)

  const LEGEND = [
    { label: 'Spacing', color: '#34d399' },
    { label: 'Typography', color: '#a78bfa' },
    { label: 'Color / BG', color: '#fb923c' },
    { label: 'Layout / Flex / Grid', color: '#38bdf8' },
    { label: 'Sizing', color: '#fbbf24' },
    { label: 'Borders', color: '#f472b6' },
    { label: 'Effects / FX', color: '#94a3b8' },
    { label: 'Variant (hover/md/dark)', color: '#e2e8f0' }
  ]

  async function sendToContent(message: Record<string, unknown>) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (!tab?.id) return
    await chrome.tabs.sendMessage(tab.id, message)
  }

  async function toggle() {
    enabled.value = !enabled.value
    setToolRunning('tailwind-inspector', enabled.value)
    await sendToContent({ type: 'INSPECTOR_TOGGLE' })
  }
</script>

<style scoped>
  @keyframes hint-pulse {
    0%, 100% { border-color: rgba(56, 189, 248, 0.3); }
    50% { border-color: rgba(56, 189, 248, 0.55); }
  }
  .hint-active { animation: hint-pulse 3s ease-in-out infinite; }
</style>
