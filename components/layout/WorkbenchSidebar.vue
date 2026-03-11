<template>
  <aside
    class="sidebar"
    role="navigation"
    aria-label="Tools"
  >
    <!-- Logo -->
    <div
      class="sidebar__logo"
      aria-hidden="true"
    >
      <span class="logo-code"> <span class="logo-bracket">&lt;</span><span class="logo-name">WB</span><span class="logo-bracket">/&gt;</span> </span>
    </div>

    <div class="bp-sep" />

    <!-- Tool navigation -->
    <nav class="sidebar__nav">
      <template
        v-for="[category, tools] in byCategory"
        :key="category"
      >
        <div class="sidebar__category-label">
          {{ CATEGORY_LABELS[category as ToolCategory] ?? category }}
        </div>

        <button
          v-for="tool in tools"
          :key="tool.id"
          class="sidebar__item"
          :class="{
            'sidebar__item--selected': activeTool === tool.id,
            'sidebar__item--running': runningTools.has(tool.id)
          }"
          :title="tool.description"
          :aria-label="tool.label"
          @click="setActiveTool(tool.id)"
        >
          <!-- Running indicator dot -->
          <span
            v-if="runningTools.has(tool.id)"
            class="sidebar__item-dot"
            aria-label="active"
          />
          <span
            class="sidebar__item-icon"
            v-html="tool.icon"
            aria-hidden="true"
          />
          <span class="sidebar__item-label">{{ tool.label }}</span>
        </button>
      </template>
    </nav>

    <!-- Footer -->
    <div class="sidebar__footer">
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
    misc: 'Misc'
  }

  const { byCategory, activeTool, runningTools, setActiveTool } = useToolRegistry()
</script>

<style scoped>
  .sidebar {
    width: 72px;
    min-width: 72px;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    background: var(--color-bp-void);
    border-right: 1px solid var(--color-bp-border);
    padding: 10px 0;
    overflow-y: auto;
    overflow-x: hidden;
  }

  /* ── Logo ──────────────────────────────────────────────────────────────── */
  .sidebar__logo {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px 0 12px;
    width: 100%;
  }

  .logo-code {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1;
  }

  .logo-bracket {
    color: var(--color-bp-muted);
  }

  .logo-name {
    color: var(--color-bp-accent);
    text-shadow: 0 0 10px rgba(56, 189, 248, 0.5);
  }

  /* ── Nav ───────────────────────────────────────────────────────────────── */
  .sidebar__nav {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    width: 100%;
    flex: 1;
    padding: 8px 6px;
  }

  .sidebar__category-label {
    width: 100%;
    text-align: center;
    font-size: 8px;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--color-bp-dim);
    padding: 10px 0 3px;
  }

  .sidebar__item {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    width: 100%;
    padding: 8px 4px;
    border-radius: var(--radius-tool);
    border: 1px solid transparent;
    background: transparent;
    color: var(--color-bp-muted);
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .sidebar__item:hover {
    background: rgba(37, 99, 235, 0.08);
    border-color: rgba(37, 99, 235, 0.2);
    color: var(--color-bp-text);
  }

  /* Currently viewed tool */
  .sidebar__item--selected {
    background: rgba(37, 99, 235, 0.15);
    border-color: rgba(37, 99, 235, 0.4);
    color: var(--color-bp-accent);
    box-shadow: 0 0 8px rgba(56, 189, 248, 0.08);
  }

  .sidebar__item--selected .sidebar__item-icon {
    filter: drop-shadow(0 0 4px rgba(56, 189, 248, 0.5));
  }

  /* Currently running on the page (may differ from selected) */
  .sidebar__item--running {
    border-color: rgba(16, 185, 129, 0.3);
  }

  .sidebar__item--running.sidebar__item--selected {
    border-color: rgba(56, 189, 248, 0.5);
  }

  /* Green dot indicator for running tools */
  .sidebar__item-dot {
    position: absolute;
    top: 5px;
    right: 5px;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #34d399;
    box-shadow: 0 0 5px rgba(52, 211, 153, 0.7);
    animation: dot-pulse 2.5s ease-in-out infinite;
  }

  @keyframes dot-pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.4;
    }
  }

  .sidebar__item-icon {
    width: 20px;
    height: 20px;
  }

  .sidebar__item-icon :deep(svg) {
    width: 100%;
    height: 100%;
  }

  .sidebar__item-label {
    font-size: 9px;
    font-weight: 500;
    letter-spacing: 0.03em;
    text-align: center;
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }

  /* Footer */
  .sidebar__footer {
    padding: 10px 0 0;
    display: flex;
    justify-content: center;
  }
</style>
