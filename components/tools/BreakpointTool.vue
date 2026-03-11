<template>
  <div class="bp-tool">
    <!-- Live breakpoint badge -->
    <div class="bp-tool__hero">
      <div
        class="bp-badge"
        :style="{ borderColor: current.color, boxShadow: `0 0 20px ${current.color}30` }"
      >
        <span
          class="bp-badge__name"
          :style="{ color: current.color }"
          >{{ current.name }}</span
        >
        <span class="bp-badge__px">{{ viewport.w }} × {{ viewport.h }}px</span>
      </div>
    </div>

    <div class="bp-sep my-4" />

    <!-- Breakpoint scale -->
    <div class="scale">
      <div
        v-for="bp in BREAKPOINTS"
        :key="bp.name"
        class="scale__row"
        :class="{ 'scale__row--active': bp.name === current.name }"
      >
        <div class="scale__track">
          <div
            class="scale__fill"
            :style="{ width: `${Math.min((viewport.w / bp.max) * 100, 100)}%`, background: bp.color }"
          />
        </div>
        <span
          class="scale__label"
          :style="bp.name === current.name ? { color: bp.color } : {}"
        >
          {{ bp.name }}
        </span>
        <span class="scale__range">{{ bp.min }}{{ bp.max < 99999 ? `–${bp.max}` : '+' }}px</span>
        <span class="scale__prefix">{{ bp.prefix }}</span>
      </div>
    </div>

    <div class="bp-sep my-4" />

    <!-- Viewport info -->
    <div class="info-grid">
      <div class="info-cell">
        <span class="info-label">Width</span>
        <span class="info-value">{{ viewport.w }}px</span>
      </div>
      <div class="info-cell">
        <span class="info-label">Height</span>
        <span class="info-value">{{ viewport.h }}px</span>
      </div>
      <div class="info-cell">
        <span class="info-label">Ratio</span>
        <span class="info-value">{{ ratio }}</span>
      </div>
      <div class="info-cell">
        <span class="info-label">DPR</span>
        <span class="info-value">{{ dpr }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, onUnmounted } from 'vue'
  import { useToolRegistry } from '../../composables/useToolRegistry'

  const { setToolRunning } = useToolRegistry()
  setToolRunning('breakpoint', true)

  const BREAKPOINTS = [
    { name: 'xs', prefix: '(none)', min: 0, max: 639, color: '#94a3b8' },
    { name: 'sm', prefix: 'sm:', min: 640, max: 767, color: '#38bdf8' },
    { name: 'md', prefix: 'md:', min: 768, max: 1023, color: '#818cf8' },
    { name: 'lg', prefix: 'lg:', min: 1024, max: 1279, color: '#a78bfa' },
    { name: 'xl', prefix: 'xl:', min: 1280, max: 1535, color: '#f472b6' },
    { name: '2xl', prefix: '2xl:', min: 1536, max: 99999, color: '#fb923c' }
  ]

  const viewport = ref({ w: 0, h: 0 })
  const dpr = ref(1)

  function poll() {
    chrome.devtools.inspectedWindow.eval('JSON.stringify({ w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio })', (result: string | null) => {
      if (!result) return
      try {
        const data = JSON.parse(result as string)
        viewport.value = { w: data.w, h: data.h }
        dpr.value = Math.round(data.dpr * 100) / 100
      } catch {}
    })
  }

  const current = computed(() => {
    const w = viewport.value.w
    return BREAKPOINTS.findLast(bp => w >= bp.min) ?? BREAKPOINTS[0]
  })

  const ratio = computed(() => {
    const { w, h } = viewport.value
    if (!h) return '—'
    const g = gcd(w, h)
    return `${w / g}:${h / g}`
  })

  function gcd(a: number, b: number): number {
    return b === 0 ? a : gcd(b, a % b)
  }

  let interval: ReturnType<typeof setInterval>
  onMounted(() => {
    poll()
    interval = setInterval(poll, 500)
  })
  onUnmounted(() => {
    clearInterval(interval)
    setToolRunning('breakpoint', false)
  })
</script>

<style scoped>
  .bp-tool {
    display: flex;
    flex-direction: column;
    padding: 4px 0;
  }

  /* Hero badge */
  .bp-tool__hero {
    display: flex;
    justify-content: center;
    padding: 8px 0;
  }

  .bp-badge {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 20px 36px;
    border-radius: 12px;
    border: 1px solid;
    background: rgba(10, 22, 40, 0.6);
    transition: all 0.3s ease;
  }

  .bp-badge__name {
    font-family: var(--font-mono);
    font-size: 32px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.02em;
    transition: color 0.3s ease;
  }

  .bp-badge__px {
    font-family: var(--font-mono);
    font-size: 13px;
    color: var(--color-bp-muted);
    letter-spacing: 0.02em;
  }

  /* Scale bars */
  .scale {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .scale__row {
    display: grid;
    grid-template-columns: 1fr 32px 90px 36px;
    align-items: center;
    gap: 10px;
    padding: 5px 0;
    border-radius: 4px;
    transition: all 0.2s ease;
  }

  .scale__row--active {
    background: rgba(37, 99, 235, 0.06);
    padding: 5px 8px;
    margin: 0 -8px;
  }

  .scale__track {
    height: 4px;
    background: rgba(255, 255, 255, 0.06);
    border-radius: 2px;
    overflow: hidden;
  }

  .scale__fill {
    height: 100%;
    border-radius: 2px;
    transition: width 0.4s ease;
    opacity: 0.7;
  }

  .scale__label {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    color: var(--color-bp-muted);
    text-align: center;
    transition: color 0.2s;
  }

  .scale__range {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--color-bp-muted);
    text-align: right;
  }

  .scale__prefix {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--color-bp-dim);
  }

  /* Info grid */
  .info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .info-cell {
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding: 10px 12px;
    background: var(--color-bp-surface);
    border: 1px solid var(--color-bp-border);
    border-radius: var(--radius-tool);
  }

  .info-label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--color-bp-muted);
  }

  .info-value {
    font-family: var(--font-mono);
    font-size: 14px;
    font-weight: 600;
    color: var(--color-bp-accent);
  }
</style>
