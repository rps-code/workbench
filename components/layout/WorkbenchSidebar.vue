<template>
  <aside
    class="w-14.5 min-w-14.5 h-full flex flex-col bg-bp-void border-r border-bp-border"
    role="navigation"
    aria-label="Tools"
  >
    <div class="flex items-center justify-center h-12 border-b border-bp-border shrink-0">
      <span class="font-mono text-[12px] font-bold tracking-tight leading-none">
        <span class="text-bp-dim">&lt;</span><span class="text-bp-accent [text-shadow:0_0_10px_rgba(56,189,248,0.5)]">WB</span><span class="text-bp-dim">/&gt;</span>
      </span>
    </div>

    <nav class="flex-1 overflow-y-auto py-1">
      <template
        v-for="([category, tools], idx) in Array.from(byCategory)"
        :key="category"
      >
        <div v-if="idx > 0" class="mx-3 my-1.5 h-px bg-white/8" />

        <button
          v-for="tool in tools"
          :key="tool.id"
          class="relative flex items-center justify-center w-full h-11 border border-transparent text-bp-muted cursor-pointer transition-all hover:bg-blue-600/8 hover:border-blue-600/20 hover:text-bp-text"
          :class="{
            'bg-blue-600/15 border-blue-600/40 text-bp-accent shadow-[0_0_8px_rgba(56,189,248,0.08)]': activeTool === tool.id,
            'border-emerald-500/30!': runningTools.has(tool.id) && activeTool !== tool.id,
            'border-sky-400/50!': runningTools.has(tool.id) && activeTool === tool.id,
          }"
          :aria-label="tool.label"
          @mouseenter="showTooltip(tool, $event)"
          @mouseleave="activeTooltip = null"
          @click="setActiveTool(tool.id)"
        >
          <span
            v-if="runningTools.has(tool.id)"
            class="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.7)] animate-pulse"
          />
          <span
            class="w-5 h-5 [&_svg]:w-full [&_svg]:h-full"
            :class="{ 'icon--selected': activeTool === tool.id }"
            v-html="tool.icon"
            aria-hidden="true"
          />
        </button>
      </template>
    </nav>

    <div class="flex items-center justify-center h-9 border-t border-bp-border shrink-0">
      <span class="bp-tag">v{{ version }}</span>
    </div>
  </aside>

  <Teleport to="body">
    <div
      v-if="activeTooltip"
      class="fixed pointer-events-none z-9999 px-3 py-2 rounded-tool shadow-lg"
      :style="{ background: 'var(--color-bp-raised)', border: '1px solid var(--color-bp-border)', left: activeTooltip.x + 'px', top: activeTooltip.y + 'px', transform: 'translateY(-50%)' }"
    >
      <div style="font-size: 12px; font-weight: 600; color: var(--color-bp-text); white-space: nowrap;">{{ activeTooltip.label }}</div>
      <div style="font-size: 10px; color: var(--color-bp-muted); margin-top: 2px; max-width: 200px; line-height: 1.4;">{{ activeTooltip.description }}</div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { useToolRegistry } from '../../composables/useToolRegistry'
  import type { ToolMeta } from '../../types/tools'
  import { version } from '../../package.json'

  interface TooltipState {
    label: string
    description: string
    x: number
    y: number
  }

  const { byCategory, activeTool, runningTools, setActiveTool } = useToolRegistry()
  const activeTooltip = ref<TooltipState | null>(null)

  function showTooltip(tool: ToolMeta, e: MouseEvent) {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    activeTooltip.value = {
      label: tool.label,
      description: tool.description,
      x: rect.right + 8,
      y: rect.top + rect.height / 2
    }
  }
</script>

<style scoped>
  .icon--selected {
    filter: drop-shadow(0 0 4px rgba(56, 189, 248, 0.5));
  }
</style>
