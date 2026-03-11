<template>
  <div class="spacing-tool">
    <!-- Converter -->
    <div class="converter">
      <div class="converter__inputs">
        <div class="field">
          <label class="field__label">px</label>
          <input
            v-model.number="pxValue"
            type="number"
            class="field__input"
            placeholder="16"
            @input="fromPx"
          />
        </div>
        <span class="converter__sep">↔</span>
        <div class="field">
          <label class="field__label">rem</label>
          <input
            v-model.number="remValue"
            type="number"
            step="0.125"
            class="field__input"
            placeholder="1"
            @input="fromRem"
          />
        </div>
        <div class="field">
          <label class="field__label">Tailwind</label>
          <input
            :value="twEquivalent"
            type="text"
            class="field__input field__input--mono field__input--readonly"
            readonly
            placeholder="—"
          />
        </div>
      </div>
      <p
        v-if="twEquivalent"
        class="converter__hint"
      >
        Closest: <code>{{ twEquivalent }}</code> = {{ (remValue * BASE_FONT).toFixed(1) }}px = {{ remValue }}rem
      </p>
    </div>

    <div class="bp-sep my-4" />

    <!-- Scale table -->
    <div class="scale-header">
      <span>Scale</span>
      <div class="scale-header__search">
        <input
          v-model="search"
          type="text"
          class="field__input field__input--sm"
          placeholder="Filter…"
        />
      </div>
    </div>

    <div class="scale-table">
      <div class="scale-table__head">
        <span>Class</span>
        <span>rem</span>
        <span>px</span>
        <span>Bar</span>
      </div>
      <div
        v-for="row in filteredScale"
        :key="row.key"
        class="scale-table__row"
        :class="{ 'scale-table__row--match': row.key === twEquivalent }"
        @click="selectScale(row)"
      >
        <span class="scale-table__key">{{ row.key }}</span>
        <span class="scale-table__rem">{{ row.rem }}</span>
        <span class="scale-table__px">{{ row.px }}px</span>
        <span class="scale-table__bar-wrap">
          <span
            class="scale-table__bar"
            :style="{ width: `${Math.min((row.px / 320) * 100, 100)}%` }"
          />
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue'

  const BASE_FONT = 16 // px

  // Full Tailwind v3/v4 default spacing scale
  const SCALE_RAW: [string, number][] = [
    ['0', 0],
    ['px', 1 / 16],
    ['0.5', 0.125],
    ['1', 0.25],
    ['1.5', 0.375],
    ['2', 0.5],
    ['2.5', 0.625],
    ['3', 0.75],
    ['3.5', 0.875],
    ['4', 1],
    ['5', 1.25],
    ['6', 1.5],
    ['7', 1.75],
    ['8', 2],
    ['9', 2.25],
    ['10', 2.5],
    ['11', 2.75],
    ['12', 3],
    ['14', 3.5],
    ['16', 4],
    ['20', 5],
    ['24', 6],
    ['28', 7],
    ['32', 8],
    ['36', 9],
    ['40', 10],
    ['44', 11],
    ['48', 12],
    ['52', 13],
    ['56', 14],
    ['60', 15],
    ['64', 16],
    ['72', 18],
    ['80', 20],
    ['96', 24]
  ]

  const SCALE = SCALE_RAW.map(([key, rem]) => ({
    key,
    rem,
    px: Math.round(rem * BASE_FONT * 1000) / 1000
  }))

  const pxValue = ref<number>(16)
  const remValue = ref<number>(1)
  const search = ref('')

  const filteredScale = computed(() => {
    const q = search.value.trim().toLowerCase()
    if (!q) return SCALE
    return SCALE.filter(r => r.key.includes(q) || String(r.px).includes(q) || String(r.rem).includes(q))
  })

  const twEquivalent = computed(() => {
    const rem = remValue.value
    const closest = SCALE.reduce((best, row) => (Math.abs(row.rem - rem) < Math.abs(best.rem - rem) ? row : best))
    return Math.abs(closest.rem - rem) < 0.001 ? closest.key : `~${closest.key}`
  })

  function fromPx() {
    remValue.value = Math.round((pxValue.value / BASE_FONT) * 1000) / 1000
  }

  function fromRem() {
    pxValue.value = Math.round(remValue.value * BASE_FONT * 1000) / 1000
  }

  function selectScale(row: (typeof SCALE)[number]) {
    remValue.value = row.rem
    pxValue.value = row.px
  }
</script>

<style scoped>
  .spacing-tool {
    display: flex;
    flex-direction: column;
  }

  /* ── Converter ──────────────────────────────────────────────────────────── */
  .converter__inputs {
    display: flex;
    align-items: flex-end;
    gap: 10px;
  }

  .converter__sep {
    font-size: 16px;
    color: var(--color-bp-muted);
    padding-bottom: 6px;
  }

  .converter__hint {
    margin-top: 10px;
    font-size: 11px;
    color: var(--color-bp-muted);
  }

  .converter__hint code {
    font-family: var(--font-mono);
    color: var(--color-bp-accent);
    background: rgba(56, 189, 248, 0.1);
    padding: 1px 5px;
    border-radius: 3px;
  }

  /* ── Fields ─────────────────────────────────────────────────────────────── */
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
  }

  .field__label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--color-bp-muted);
  }

  .field__input {
    width: 100%;
    padding: 7px 10px;
    background: var(--color-bp-surface);
    border: 1px solid var(--color-bp-border);
    border-radius: var(--radius-tool);
    color: var(--color-bp-text);
    font-size: 13px;
    outline: none;
    transition: border-color 0.15s;
  }

  .field__input:focus {
    border-color: var(--color-bp-accent);
  }

  .field__input--mono {
    font-family: var(--font-mono);
  }

  .field__input--readonly {
    color: var(--color-bp-accent);
    cursor: default;
  }

  .field__input--sm {
    padding: 4px 8px;
    font-size: 12px;
  }

  /* ── Scale table ─────────────────────────────────────────────────────────── */
  .scale-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-bp-muted);
    margin-bottom: 10px;
  }

  .scale-header__search {
    width: 90px;
  }

  .scale-table {
    display: flex;
    flex-direction: column;
    gap: 1px;
    max-height: 340px;
    overflow-y: auto;
    border: 1px solid var(--color-bp-border);
    border-radius: var(--radius-panel);
    overflow: hidden;
  }

  .scale-table__head {
    display: grid;
    grid-template-columns: 40px 50px 50px 1fr;
    gap: 8px;
    padding: 6px 10px;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-bp-muted);
    background: var(--color-bp-void);
    border-bottom: 1px solid var(--color-bp-border);
    position: sticky;
    top: 0;
    z-index: 1;
  }

  .scale-table__row {
    display: grid;
    grid-template-columns: 40px 50px 50px 1fr;
    gap: 8px;
    align-items: center;
    padding: 5px 10px;
    font-size: 11px;
    font-family: var(--font-mono);
    background: var(--color-bp-surface);
    cursor: pointer;
    transition: background 0.1s;
  }

  .scale-table__row:hover {
    background: rgba(37, 99, 235, 0.08);
  }

  .scale-table__row--match {
    background: rgba(56, 189, 248, 0.08);
    color: var(--color-bp-accent);
  }

  .scale-table__key {
    font-weight: 600;
    color: var(--color-bp-accent);
  }

  .scale-table__rem,
  .scale-table__px {
    color: var(--color-bp-muted);
    font-size: 10px;
  }

  .scale-table__bar-wrap {
    height: 4px;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 2px;
    overflow: hidden;
  }

  .scale-table__bar {
    display: block;
    height: 100%;
    background: rgba(37, 99, 235, 0.5);
    border-radius: 2px;
  }
</style>
