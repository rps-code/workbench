<template>
  <aside
    class="w-18 min-w-18 h-full flex flex-col items-center bg-bp-void border-r border-bp-border py-2.5 overflow-y-auto overflow-x-hidden"
    role="navigation"
    aria-label="Tools"
  >
    <div class="flex items-center justify-center pb-3 pt-1 w-full">
      <span class="font-mono text-[11px] font-bold tracking-tight leading-none">
        <span class="text-bp-muted">&lt;</span><span class="text-bp-accent [text-shadow:0_0_10px_rgba(56,189,248,0.5)]">WB</span><span class="text-bp-muted">/&gt;</span>
      </span>
    </div>

    <div class="bp-sep w-full" />

    <nav class="flex flex-col items-center gap-0.5 w-full flex-1 px-1.5 py-2">
      <template
        v-for="[category, tools] in byCategory"
        :key="category"
      >
        <div class="w-full text-center text-[8px] font-semibold tracking-widest uppercase text-bp-dim pt-2.5 pb-0.5">
          {{ CATEGORY_LABELS[category as ToolCategory] ?? category }}
        </div>

        <button
          v-for="tool in tools"
          :key="tool.id"
          class="relative flex flex-col items-center gap-1 w-full py-2 px-1 rounded-tool border border-transparent bg-transparent text-bp-muted cursor-pointer transition-all hover:bg-blue-600/8 hover:border-blue-600/20 hover:text-bp-text"
          :class="{
            'bg-blue-600/15 border-blue-600/40 text-bp-accent shadow-[0_0_8px_rgba(56,189,248,0.08)]': activeTool === tool.id,
            'border-emerald-500/30!': runningTools.has(tool.id) && activeTool !== tool.id,
            'border-sky-400/50!': runningTools.has(tool.id) && activeTool === tool.id,
          }"
          :title="tool.description"
          :aria-label="tool.label"
          @click="setActiveTool(tool.id)"
        >
          <span
            v-if="runningTools.has(tool.id)"
            class="absolute top-1.25 right-1.25 w-1.25 h-1.25 rounded-full bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.7)] animate-pulse"
            aria-label="active"
          />
          <span
            class="w-5 h-5 [&_svg]:w-full [&_svg]:h-full"
            :class="{ 'icon--selected': activeTool === tool.id }"
            v-html="tool.icon"
            aria-hidden="true"
          />
          <span class="text-[9px] font-medium tracking-[0.03em] text-center leading-tight whitespace-nowrap overflow-hidden text-ellipsis max-w-full">
            {{ tool.label }}
          </span>
        </button>
      </template>
    </nav>

    <div class="pt-2.5 flex justify-center">
      <span class="bp-tag">v0.1</span>
    </div>
  </aside>
</template>

<script setup lang="ts">
  import { useToolRegistry } from '../../composables/useToolRegistry'
  import type { ToolMeta } from '../../types/tools'

  type ToolCategory = ToolMeta['category']

  const CATEGORY_LABELS: Record<ToolCategory, string> = {
    page: 'Page',
    inspect: 'Inspect',
    convert: 'Convert',
    misc: 'Misc',
    gc: 'Gamechanger'
  }

  const { byCategory, activeTool, runningTools, setActiveTool } = useToolRegistry()
</script>

<style scoped>
  .icon--selected {
    filter: drop-shadow(0 0 4px rgba(56, 189, 248, 0.5));
  }
</style>
