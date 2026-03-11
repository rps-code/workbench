<template>
  <div class="tw-inspector-tool">
    <!-- Status + toggle -->
    <div class="tw-inspector-tool__status-row">
      <button
        class="btn"
        :class="enabled ? 'btn--danger' : 'btn--primary'"
        @click="toggle"
      >
        {{ enabled ? 'Stop Inspecting' : 'Start Inspecting' }}
      </button>
      <div
        class="status-pill"
        :class="enabled ? 'status-pill--on' : 'status-pill--off'"
      >
        <span class="status-pill__dot" />
        <span>{{ enabled ? 'Inspecting' : 'Inactive' }}</span>
      </div>
    </div>

    <div class="bp-sep my-6" />

    <!-- Idle / Active hint -->
    <div
      v-if="!enabled"
      class="hint-card hint-card--idle"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        class="hint-card__icon"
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
      class="hint-card hint-card--active"
    >
      <p>Move your cursor over elements. A floating tooltip shows all classes grouped by category with computed values.</p>
    </div>

    <div class="bp-sep my-6" />

    <!-- Colour legend -->
    <div class="legend-label">Category colours</div>
    <div class="legend">
      <div
        v-for="item in LEGEND"
        :key="item.label"
        class="legend__item"
      >
        <span
          class="legend__swatch"
          :style="{ background: item.color }"
        />
        <span class="legend__label">{{ item.label }}</span>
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
  .tw-inspector-tool {
    display: flex;
    flex-direction: column;
    padding: 8px 0;
    gap: 4px;
  }

  .tw-inspector-tool__status-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  /* Status pill */
  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.04em;
    border: 1px solid;
  }

  .status-pill--on {
    background: rgba(16, 185, 129, 0.1);
    border-color: rgba(16, 185, 129, 0.35);
    color: #34d399;
  }

  .status-pill--off {
    background: rgba(100, 116, 139, 0.08);
    border-color: rgba(100, 116, 139, 0.25);
    color: var(--color-bp-muted);
  }

  .status-pill__dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: currentColor;
  }

  .status-pill--on .status-pill__dot {
    box-shadow: 0 0 6px currentColor;
    animation: pulse-dot 2s ease-in-out infinite;
  }

  @keyframes pulse-dot {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.4;
    }
  }

  /* Hint card */
  .hint-card {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 18px 16px;
    border-radius: 8px;
    border: 1px dashed;
    font-size: 12px;
    line-height: 1.6;
  }

  .hint-card--idle {
    border-color: var(--color-bp-border);
    color: var(--color-bp-muted);
  }

  .hint-card--active {
    border-color: rgba(56, 189, 248, 0.3);
    background: rgba(56, 189, 248, 0.04);
    color: rgba(56, 189, 248, 0.85);
    animation: hint-pulse 3s ease-in-out infinite;
  }

  .hint-card__icon {
    width: 28px;
    height: 28px;
    flex-shrink: 0;
    opacity: 0.45;
  }

  @keyframes hint-pulse {
    0%,
    100% {
      border-color: rgba(56, 189, 248, 0.3);
    }
    50% {
      border-color: rgba(56, 189, 248, 0.55);
    }
  }

  /* Legend */
  .legend-label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-bp-muted);
    margin-bottom: 10px;
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .legend__item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: var(--color-bp-muted);
  }

  .legend__swatch {
    width: 9px;
    height: 9px;
    border-radius: 2px;
    flex-shrink: 0;
  }

  /* Ghost button */
  .btn {
    display: inline-flex;
    align-items: center;
    padding: 6px 14px;
    border-radius: var(--radius-tool);
    font-size: 12px;
    font-weight: 500;
    border: 1px solid transparent;
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;
  }

  .btn--primary {
    background: rgba(37, 99, 235, 0.85);
    border-color: rgba(56, 189, 248, 0.5);
    color: #e0f2fe;
    font-weight: 600;
    box-shadow: 0 0 10px rgba(56, 189, 248, 0.15);
  }

  .btn--primary:hover {
    background: rgba(37, 99, 235, 1);
    border-color: rgba(56, 189, 248, 0.8);
    box-shadow: 0 0 16px rgba(56, 189, 248, 0.25);
  }

  .btn--danger {
    background: rgba(127, 29, 29, 0.6);
    border-color: rgba(239, 68, 68, 0.4);
    color: #fca5a5;
    font-weight: 600;
  }

  .btn--danger:hover {
    background: rgba(153, 27, 27, 0.8);
    border-color: rgba(239, 68, 68, 0.6);
  }
</style>
