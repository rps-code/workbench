<template>
  <div class="flex flex-col gap-5">
    <ToolToggle
      :active="enabled"
      enable-label="Start Inspecting"
      disable-label="Stop Inspecting"
      active-label="Inspecting"
      @toggle="toggle"
    />

    <div class="bp-sep" />

    <div
      v-if="!enabled"
      class="flex items-center gap-3.5 px-4 py-4 rounded-panel border border-dashed border-bp-border text-xs text-bp-muted leading-relaxed"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="w-7 h-7 shrink-0 opacity-45">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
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
      <div class="text-[10px] font-semibold tracking-[0.08em] uppercase text-bp-muted mb-2.5">Category Colours</div>
      <div class="flex flex-wrap gap-2">
        <div
          v-for="item in LEGEND"
          :key="item.label"
          class="flex items-center gap-1.5 text-[11px] text-bp-muted"
        >
          <span class="w-2.5 h-2.5 rounded-sm shrink-0" :style="{ background: item.colour }" />
          <span>{{ item.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useToolRegistry } from '../../composables/useToolRegistry'
  import { useContentBridge } from '../../composables/useContentBridge'
  import ToolToggle from '../ToolToggle.vue'

  const { setToolRunning, runningTools } = useToolRegistry()
  const { sendToContent } = useContentBridge()
  const enabled = computed(() => runningTools.has('tailwind-inspector'))

  const LEGEND = [
    { label: 'Spacing', colour: '#34d399' },
    { label: 'Typography', colour: '#a78bfa' },
    { label: 'Colour / BG', colour: '#fb923c' },
    { label: 'Layout / Flex / Grid', colour: '#38bdf8' },
    { label: 'Sizing', colour: '#fbbf24' },
    { label: 'Borders', colour: '#f472b6' },
    { label: 'Effects / FX', colour: '#94a3b8' },
    { label: 'Variant (hover/md/dark)', colour: '#e2e8f0' }
  ]

  async function toggle() {
    const next = !enabled.value
    setToolRunning('tailwind-inspector', next)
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
