<template>
  <main
    class="flex-1 flex flex-col overflow-hidden h-full"
    role="main"
  >
    <header class="flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-11 bg-[rgba(7,13,26,0.6)] backdrop-blur-sm">
      <div class="flex items-center gap-2 shrink-0">
        <span
          v-if="currentTool"
          class="w-4.5 h-4.5 text-bp-accent [&_svg]:w-full [&_svg]:h-full"
          v-html="currentTool.icon"
          aria-hidden="true"
        />
        <h1 class="text-[13px] font-semibold text-bp-text tracking-[0.02em]">{{ currentTool?.label ?? 'Workbench' }}</h1>
        <span
          v-if="currentTool"
          class="bp-tag"
        >
          {{ currentTool.category }}
        </span>
      </div>
      <div class="flex-1 flex justify-end">
        <p class="text-[11px] text-bp-muted text-right max-w-xs">{{ currentTool?.description ?? '' }}</p>
      </div>
    </header>

    <div class="bp-sep" />

    <div class="flex-1 overflow-auto p-5">
      <Transition
        name="fade"
        mode="out-in"
      >
        <component
          :is="currentTool?.component"
          v-if="currentTool"
          :key="currentTool.id"
        />
        <div
          v-else
          class="flex items-center justify-center h-full"
        >
          <p class="text-bp-muted text-sm">Select a tool from the sidebar.</p>
        </div>
      </Transition>
    </div>
  </main>
</template>

<script setup lang="ts">
  import { useToolRegistry } from '../../composables/useToolRegistry'

  const { currentTool } = useToolRegistry()
</script>
