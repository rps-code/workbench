<template>
  <main
    class="tool-panel"
    role="main"
  >
    <!-- Header bar -->
    <header class="tool-panel__header">
      <div class="tool-panel__header-left">
        <span
          class="tool-panel__header-icon"
          v-if="currentTool"
          v-html="currentTool.icon"
          aria-hidden="true"
        />
        <h1 class="tool-panel__title">{{ currentTool?.label ?? 'Workbench' }}</h1>
        <span
          v-if="currentTool"
          class="bp-tag"
          >{{ currentTool.category }}</span
        >
      </div>
      <div class="tool-panel__header-right">
        <p class="tool-panel__description">{{ currentTool?.description ?? '' }}</p>
      </div>
    </header>

    <div class="bp-sep" />

    <!-- Tool viewport -->
    <div class="tool-panel__content">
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
          class="tool-panel__empty"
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

<style scoped>
  .tool-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    height: 100%;
  }

  /* Header */
  .tool-panel__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 14px;
    min-height: 44px;
    background: rgba(7, 13, 26, 0.6);
    backdrop-filter: blur(4px);
  }

  .tool-panel__header-left {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .tool-panel__header-icon {
    width: 18px;
    height: 18px;
    color: var(--color-bp-accent);
  }

  .tool-panel__header-icon :deep(svg) {
    width: 100%;
    height: 100%;
  }

  .tool-panel__title {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-bp-text);
    letter-spacing: 0.02em;
  }

  .tool-panel__header-right {
    flex: 1;
    display: flex;
    justify-content: flex-end;
  }

  .tool-panel__description {
    font-size: 11px;
    color: var(--color-bp-muted);
    text-align: right;
    max-width: 320px;
  }

  /* Content */
  .tool-panel__content {
    flex: 1;
    overflow: auto;
    padding: 20px;
  }

  .tool-panel__empty {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
  }
</style>
