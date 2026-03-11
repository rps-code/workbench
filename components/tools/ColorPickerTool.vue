<template>
  <div class="color-tool">
    <!-- Eyedropper -->
    <div class="picker-row">
      <button
        class="eyedropper-btn"
        :class="{ 'eyedropper-btn--active': picking }"
        :disabled="!supportsEyeDropper"
        @click="openEyeDropper"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="eyedropper-btn__icon"
        >
          <path d="M2 20l4-4 9-9-4-4L2 20z" />
          <path d="M11 3l4 4" />
          <path d="M18 6l-4-4 2.5-2.5L22 5.5 18 6z" />
        </svg>
        {{ picking ? 'Picking…' : 'Pick from page' }}
      </button>

      <p
        v-if="!supportsEyeDropper"
        class="unsupported"
      >
        EyeDropper API not supported in this browser.
      </p>
    </div>

    <!-- Color swatch + hex input -->
    <div class="color-display">
      <div
        class="swatch"
        :style="{ background: hex }"
      />
      <input
        v-model="hex"
        type="text"
        class="hex-input"
        placeholder="#38bdf8"
        spellcheck="false"
        @input="onHexInput"
      />
      <button
        class="copy-btn"
        :class="{ 'copy-btn--copied': copied }"
        @click="copy(hex)"
      >
        {{ copied ? '✓' : 'Copy' }}
      </button>
    </div>

    <div class="bp-sep my-4" />

    <!-- Colour format outputs -->
    <div class="formats">
      <div
        v-for="fmt in formats"
        :key="fmt.label"
        class="format-row"
      >
        <span class="format-row__label">{{ fmt.label }}</span>
        <span class="format-row__value">{{ fmt.value }}</span>
        <button
          class="copy-btn copy-btn--sm"
          @click="copy(fmt.value)"
        >
          Copy
        </button>
      </div>
    </div>

    <div class="bp-sep my-4" />

    <!-- Nearest Tailwind color -->
    <div class="tw-match">
      <span class="tw-match__label">Nearest Tailwind</span>
      <div
        v-if="nearestTw"
        class="tw-match__result"
      >
        <span
          class="tw-match__swatch"
          :style="{ background: nearestTw.hex }"
        />
        <code
          class="tw-match__name"
          @click="copy(nearestTw.name)"
          >{{ nearestTw.name }}</code
        >
        <span class="tw-match__hex">{{ nearestTw.hex }}</span>
        <span class="tw-match__diff">Δ {{ nearestTw.diff }}</span>
      </div>
    </div>

    <div class="bp-sep my-4" />

    <!-- History -->
    <div
      v-if="history.length"
      class="history"
    >
      <div class="history__label">Recent</div>
      <div class="history__swatches">
        <button
          v-for="(c, i) in history"
          :key="i"
          class="history__dot"
          :style="{ background: c }"
          :title="c"
          @click="setHex(c)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue'

  // ── State ─────────────────────────────────────────────────────────────────
  const hex = ref('#38bdf8')
  const picking = ref(false)
  const copied = ref(false)
  const history = ref<string[]>([])
  const supportsEyeDropper = 'EyeDropper' in window

  // ── EyeDropper ────────────────────────────────────────────────────────────
  async function openEyeDropper() {
    if (!supportsEyeDropper) return
    picking.value = true
    try {
      const dropper = new (window as any).EyeDropper()
      const result = await dropper.open()
      setHex(result.sRGBHex)
    } catch {
      // User cancelled
    } finally {
      picking.value = false
    }
  }

  function setHex(value: string) {
    hex.value = value.toLowerCase()
    if (!history.value.includes(value)) {
      history.value = [value, ...history.value].slice(0, 12)
    }
  }

  function onHexInput() {
    // Normalise input
    const v = hex.value.trim()
    if (/^#[0-9a-f]{6}$/i.test(v) || /^#[0-9a-f]{3}$/i.test(v)) {
      hex.value = v.toLowerCase()
    }
  }

  // ── Colour conversions ────────────────────────────────────────────────────
  function hexToRgb(h: string): [number, number, number] {
    const clean = h.replace('#', '')
    const full =
      clean.length === 3
        ? clean
            .split('')
            .map(c => c + c)
            .join('')
        : clean
    const n = parseInt(full, 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }

  function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
    r /= 255
    g /= 255
    b /= 255
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const l = (max + min) / 2
    if (max === min) return [0, 0, Math.round(l * 100)]
    const d = max - min
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    let h = 0
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
    else if (max === g) h = ((b - r) / d + 2) / 6
    else h = ((r - g) / d + 4) / 6
    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
  }

  const formats = computed(() => {
    if (!/^#[0-9a-f]{3,6}$/i.test(hex.value)) return []
    const [r, g, b] = hexToRgb(hex.value)
    const [h, s, l] = rgbToHsl(r, g, b)
    return [
      { label: 'HEX', value: hex.value },
      { label: 'RGB', value: `rgb(${r}, ${g}, ${b})` },
      { label: 'HSL', value: `hsl(${h}, ${s}%, ${l}%)` },
      { label: 'RGB %', value: `${((r / 255) * 100).toFixed(1)}% ${((g / 255) * 100).toFixed(1)}% ${((b / 255) * 100).toFixed(1)}%` }
    ]
  })

  // ── Nearest Tailwind colour ───────────────────────────────────────────────
  // Subset of Tailwind palette (300–700 range for common usage)
  const TW_COLORS: [string, string][] = [
    ['slate-100', '#f1f5f9'],
    ['slate-200', '#e2e8f0'],
    ['slate-400', '#94a3b8'],
    ['slate-500', '#64748b'],
    ['slate-600', '#475569'],
    ['slate-700', '#334155'],
    ['slate-800', '#1e293b'],
    ['slate-900', '#0f172a'],
    ['blue-300', '#93c5fd'],
    ['blue-400', '#60a5fa'],
    ['blue-500', '#3b82f6'],
    ['blue-600', '#2563eb'],
    ['blue-700', '#1d4ed8'],
    ['sky-300', '#7dd3fc'],
    ['sky-400', '#38bdf8'],
    ['sky-500', '#0ea5e9'],
    ['cyan-400', '#22d3ee'],
    ['cyan-500', '#06b6d4'],
    ['teal-400', '#2dd4bf'],
    ['teal-500', '#14b8a6'],
    ['green-400', '#4ade80'],
    ['green-500', '#22c55e'],
    ['emerald-400', '#34d399'],
    ['emerald-500', '#10b981'],
    ['yellow-400', '#facc15'],
    ['amber-400', '#fbbf24'],
    ['orange-400', '#fb923c'],
    ['orange-500', '#f97316'],
    ['red-400', '#f87171'],
    ['red-500', '#ef4444'],
    ['red-600', '#dc2626'],
    ['pink-400', '#f472b6'],
    ['pink-500', '#ec4899'],
    ['rose-400', '#fb7185'],
    ['purple-400', '#c084fc'],
    ['purple-500', '#a855f7'],
    ['violet-400', '#a78bfa'],
    ['indigo-400', '#818cf8'],
    ['indigo-500', '#6366f1'],
    ['white', '#ffffff'],
    ['black', '#000000']
  ]

  function colorDiff(a: [number, number, number], b: [number, number, number]) {
    return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2)
  }

  const nearestTw = computed(() => {
    if (!/^#[0-9a-f]{3,6}$/i.test(hex.value)) return null
    const rgb = hexToRgb(hex.value)
    let best = { name: '', hex: '', diff: Infinity }
    for (const [name, h] of TW_COLORS) {
      const d = colorDiff(rgb, hexToRgb(h))
      if (d < best.diff) best = { name, hex: h, diff: Math.round(d) }
    }
    return best
  })

  // ── Clipboard ─────────────────────────────────────────────────────────────
  async function copy(text: string) {
    await navigator.clipboard.writeText(text)
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  }
</script>

<style scoped>
  .color-tool {
    display: flex;
    flex-direction: column;
  }

  /* Eyedropper */
  .picker-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .eyedropper-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    border-radius: var(--radius-tool);
    border: 1px solid var(--color-bp-border);
    background: transparent;
    color: var(--color-bp-text);
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .eyedropper-btn:hover:not(:disabled) {
    background: rgba(37, 99, 235, 0.1);
    border-color: rgba(37, 99, 235, 0.4);
    color: var(--color-bp-accent);
  }

  .eyedropper-btn--active {
    background: rgba(56, 189, 248, 0.1);
    border-color: rgba(56, 189, 248, 0.4);
    color: var(--color-bp-accent);
    animation: pulse-border 1.5s ease-in-out infinite;
  }

  .eyedropper-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .eyedropper-btn__icon {
    width: 15px;
    height: 15px;
  }

  @keyframes pulse-border {
    0%,
    100% {
      border-color: rgba(56, 189, 248, 0.4);
    }
    50% {
      border-color: rgba(56, 189, 248, 0.8);
    }
  }

  .unsupported {
    font-size: 11px;
    color: var(--color-bp-muted);
  }

  /* Color display */
  .color-display {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 12px;
  }

  .swatch {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    flex-shrink: 0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
  }

  .hex-input {
    flex: 1;
    padding: 8px 12px;
    background: var(--color-bp-surface);
    border: 1px solid var(--color-bp-border);
    border-radius: var(--radius-tool);
    color: var(--color-bp-text);
    font-family: var(--font-mono);
    font-size: 14px;
    outline: none;
    transition: border-color 0.15s;
  }

  .hex-input:focus {
    border-color: var(--color-bp-accent);
  }

  /* Formats */
  .formats {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .format-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    background: var(--color-bp-surface);
    border: 1px solid var(--color-bp-border);
    border-radius: var(--radius-tool);
  }

  .format-row__label {
    width: 44px;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--color-bp-muted);
    flex-shrink: 0;
  }

  .format-row__value {
    flex: 1;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--color-bp-text);
  }

  /* Copy button */
  .copy-btn {
    padding: 4px 10px;
    border-radius: var(--radius-tool);
    border: 1px solid var(--color-bp-border);
    background: transparent;
    color: var(--color-bp-muted);
    font-size: 11px;
    cursor: pointer;
    transition: all 0.15s;
    flex-shrink: 0;
  }

  .copy-btn:hover {
    border-color: var(--color-bp-accent);
    color: var(--color-bp-accent);
  }

  .copy-btn--copied {
    border-color: #34d399;
    color: #34d399;
  }

  .copy-btn--sm {
    padding: 2px 7px;
    font-size: 10px;
  }

  /* TW match */
  .tw-match {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .tw-match__label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-bp-muted);
  }

  .tw-match__result {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    background: var(--color-bp-surface);
    border: 1px solid var(--color-bp-border);
    border-radius: var(--radius-tool);
  }

  .tw-match__swatch {
    width: 20px;
    height: 20px;
    border-radius: 4px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    flex-shrink: 0;
  }

  .tw-match__name {
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 600;
    color: var(--color-bp-accent);
    cursor: pointer;
    flex: 1;
  }

  .tw-match__name:hover {
    text-decoration: underline;
  }

  .tw-match__hex {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--color-bp-muted);
  }

  .tw-match__diff {
    font-size: 10px;
    color: var(--color-bp-dim);
  }

  /* History */
  .history {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .history__label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-bp-muted);
  }

  .history__swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .history__dot {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    cursor: pointer;
    transition: transform 0.1s;
  }

  .history__dot:hover {
    transform: scale(1.2);
    border-color: rgba(255, 255, 255, 0.3);
  }
</style>
