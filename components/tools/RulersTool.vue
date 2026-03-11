<template>
  <div class="flex flex-col gap-5">
    <ToolToggle
      :active="enabled"
      enable-label="Enable Rulers"
      disable-label="Disable"
      @toggle="toggleRulers"
    />

    <div class="bp-sep" />

    <div class="flex gap-2.5">
      <button
        class="flex-1 flex flex-col items-center gap-2 py-5 px-3 rounded-panel border border-bp-border bg-bp-surface text-bp-text cursor-pointer transition-all hover:bg-blue-600/12 hover:border-blue-600/40 hover:text-bp-accent hover:shadow-[0_0_12px_rgba(56,189,248,0.1)] disabled:opacity-30 disabled:cursor-not-allowed"
        :disabled="!enabled"
        @click="addRuler('h')"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" class="w-5.5 h-5.5">
          <line x1="2" y1="12" x2="22" y2="12" />
          <line x1="5" y1="9" x2="5" y2="15" />
          <line x1="12" y1="9" x2="12" y2="15" />
          <line x1="19" y1="9" x2="19" y2="15" />
        </svg>
        <span class="text-[13px] font-semibold">Horizontal</span>
        <span class="text-[10px] text-bp-muted">H guide</span>
      </button>

      <button
        class="flex-1 flex flex-col items-center gap-2 py-5 px-3 rounded-panel border border-bp-border bg-bp-surface text-bp-text cursor-pointer transition-all hover:bg-blue-600/12 hover:border-blue-600/40 hover:text-bp-accent hover:shadow-[0_0_12px_rgba(56,189,248,0.1)] disabled:opacity-30 disabled:cursor-not-allowed"
        :disabled="!enabled"
        @click="addRuler('v')"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" class="w-5.5 h-5.5">
          <line x1="12" y1="2" x2="12" y2="22" />
          <line x1="9" y1="5" x2="15" y2="5" />
          <line x1="9" y1="12" x2="15" y2="12" />
          <line x1="9" y1="19" x2="15" y2="19" />
        </svg>
        <span class="text-[13px] font-semibold">Vertical</span>
        <span class="text-[10px] text-bp-muted">V guide</span>
      </button>

      <button
        class="flex-1 flex flex-col items-center gap-2 py-5 px-3 rounded-panel border border-bp-border bg-bp-surface text-bp-text cursor-pointer transition-all hover:bg-red-500/10 hover:border-red-500/35 hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed"
        :disabled="!enabled"
        @click="clearAll"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" class="w-5.5 h-5.5">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
          <path d="M10 11v6M14 11v6" />
          <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
        </svg>
        <span class="text-[13px] font-semibold">Clear All</span>
        <span class="text-[10px] text-bp-muted">Remove guides</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { useToolRegistry } from '../../composables/useToolRegistry'
  import { useContentBridge } from '../../composables/useContentBridge'
  import ToolToggle from '../ToolToggle.vue'

  type Axis = 'h' | 'v'

  const { setToolRunning } = useToolRegistry()
  const { sendToContent } = useContentBridge()
  const enabled = ref(false)

  async function toggleRulers() {
    enabled.value = !enabled.value
    setToolRunning('rulers', enabled.value)
    await sendToContent({ type: 'RULERS_TOGGLE' })
  }

  async function addRuler(axis: Axis) {
    if (!enabled.value) {
      enabled.value = true
      setToolRunning('rulers', true)
    }
    await sendToContent({ type: 'RULERS_ADD', axis })
  }

  async function clearAll() {
    await sendToContent({ type: 'RULERS_CLEAR' })
  }
</script>
