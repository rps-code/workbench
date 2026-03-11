<template>
  <div class="rulers-tool">
    <!-- Status + toggle -->
    <div class="rulers-tool__status-row">
      <button
        class="btn"
        :class="enabled ? 'btn--danger' : 'btn--primary'"
        @click="toggleRulers"
      >
        {{ enabled ? 'Disable' : 'Enable Rulers' }}
      </button>
      <div
        class="status-pill"
        :class="enabled ? 'status-pill--on' : 'status-pill--off'"
      >
        <span class="status-pill__dot" />
        <span>{{ enabled ? 'Active' : 'Inactive' }}</span>
      </div>
    </div>

    <div class="bp-sep my-6" />

    <!-- Add ruler action cards -->
    <div class="rulers-tool__actions">
      <button
        class="action-card"
        :disabled="!enabled"
        @click="addRuler('h')"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          class="action-card__icon"
        >
          <line
            x1="2"
            y1="12"
            x2="22"
            y2="12"
          />
          <line
            x1="5"
            y1="9"
            x2="5"
            y2="15"
          />
          <line
            x1="12"
            y1="9"
            x2="12"
            y2="15"
          />
          <line
            x1="19"
            y1="9"
            x2="19"
            y2="15"
          />
        </svg>
        <span class="action-card__label">Horizontal</span>
        <span class="action-card__sub">H guide</span>
      </button>

      <button
        class="action-card"
        :disabled="!enabled"
        @click="addRuler('v')"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          class="action-card__icon"
        >
          <line
            x1="12"
            y1="2"
            x2="12"
            y2="22"
          />
          <line
            x1="9"
            y1="5"
            x2="15"
            y2="5"
          />
          <line
            x1="9"
            y1="12"
            x2="15"
            y2="12"
          />
          <line
            x1="9"
            y1="19"
            x2="15"
            y2="19"
          />
        </svg>
        <span class="action-card__label">Vertical</span>
        <span class="action-card__sub">V guide</span>
      </button>

      <button
        class="action-card action-card--danger"
        :disabled="!enabled"
        @click="clearAll"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          class="action-card__icon"
        >
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
          <path d="M10 11v6M14 11v6" />
          <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
        </svg>
        <span class="action-card__label">Clear All</span>
        <span class="action-card__sub">Remove guides</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { useToolRegistry } from '../../composables/useToolRegistry'

  type Axis = 'h' | 'v'

  const { setToolRunning } = useToolRegistry()
  const enabled = ref(false)

  async function sendToContent(message: Record<string, unknown>) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (!tab?.id) return
    await chrome.tabs.sendMessage(tab.id, message)
  }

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

<style scoped>
  .rulers-tool {
    display: flex;
    flex-direction: column;
    padding: 8px 0;
    gap: 4px;
  }

  .rulers-tool__status-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .rulers-tool__actions {
    display: flex;
    gap: 10px;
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

  /* Action cards */
  .action-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 20px 12px;
    border-radius: 8px;
    border: 1px solid var(--color-bp-border);
    background: var(--color-bp-surface);
    color: var(--color-bp-text);
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .action-card:hover:not(:disabled) {
    background: rgba(37, 99, 235, 0.12);
    border-color: rgba(37, 99, 235, 0.4);
    color: var(--color-bp-accent);
    box-shadow: 0 0 12px rgba(56, 189, 248, 0.1);
  }

  .action-card:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  .action-card--danger:hover:not(:disabled) {
    background: rgba(239, 68, 68, 0.1);
    border-color: rgba(239, 68, 68, 0.35);
    color: #f87171;
    box-shadow: none;
  }

  .action-card__icon {
    width: 22px;
    height: 22px;
  }

  .action-card__label {
    font-size: 13px;
    font-weight: 600;
  }

  .action-card__sub {
    font-size: 10px;
    color: var(--color-bp-muted);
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
