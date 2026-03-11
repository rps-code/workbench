<template>
  <div class="vars-tool">
    <!-- Controls -->
    <div class="controls">
      <button
        class="btn btn--primary"
        :disabled="loading"
        @click="scan"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          class="btn__icon"
        >
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-.01-7.49" />
        </svg>
        {{ loading ? 'Scanning…' : 'Scan Page' }}
      </button>
      <input
        v-model="search"
        type="text"
        class="search-input"
        placeholder="Filter variables…"
      />
      <span
        v-if="vars.length"
        class="count-badge"
        >{{ filteredVars.length }} / {{ vars.length }}</span
      >
    </div>

    <!-- Empty state -->
    <div
      v-if="!vars.length && !loading"
      class="empty"
    >
      <p>Click <strong>Scan Page</strong> to extract all CSS custom properties from the inspected tab.</p>
    </div>

    <!-- Results -->
    <div
      v-else
      class="vars-list"
    >
      <!-- Group by prefix -->
      <template
        v-for="[group, items] in groupedVars"
        :key="group"
      >
        <div class="group-header">{{ group }}</div>
        <div
          v-for="v in items"
          :key="v.name"
          class="var-row"
          @click="copyVar(v.name)"
        >
          <!-- Color swatch if value looks like a color -->
          <span
            v-if="v.isColor"
            class="var-row__swatch"
            :style="{ background: v.value }"
          />
          <span
            v-else
            class="var-row__icon"
            >—</span
          >
          <span class="var-row__name">{{ v.name }}</span>
          <span class="var-row__value">{{ v.value }}</span>
          <span
            v-if="copiedVar === v.name"
            class="var-row__copied"
            >✓</span
          >
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue'

  interface CssVar {
    name: string
    value: string
    isColor: boolean
    group: string
  }

  const vars = ref<CssVar[]>([])
  const loading = ref(false)
  const search = ref('')
  const copiedVar = ref('')

  const COLOR_RE = /^(#[0-9a-f]{3,8}|rgb|hsl|oklch|lch|lab|color\()/i
  const SPACE_RE = /^\s*[\d.]+(\s[\d.]+){1,2}\s*$/

  function detectColor(v: string): boolean {
    const t = v.trim()
    return COLOR_RE.test(t) || SPACE_RE.test(t)
  }

  function groupName(name: string): string {
    // e.g. --color-bp-accent → color, --font-sans → font, --tw-ring → tw
    const parts = name.replace('--', '').split('-')
    return parts[0] || 'other'
  }

  async function scan() {
    loading.value = true
    vars.value = []

    const script = `
      (function() {
        const vars = new Map()
        for (const sheet of document.styleSheets) {
          try {
            for (const rule of sheet.cssRules) {
              if (rule.style) {
                for (const prop of rule.style) {
                  if (prop.startsWith('--')) {
                    vars.set(prop.trim(), rule.style.getPropertyValue(prop).trim())
                  }
                }
              }
            }
          } catch(e) {}
        }
        // Also from :root computed
        const computed = window.getComputedStyle(document.documentElement)
        for (const prop of computed) {
          if (prop.startsWith('--')) {
            if (!vars.has(prop)) {
              vars.set(prop.trim(), computed.getPropertyValue(prop).trim())
            }
          }
        }
        return JSON.stringify(Object.fromEntries(vars))
      })()`

    chrome.devtools.inspectedWindow.eval(script, (result: string | null, err: unknown) => {
      loading.value = false
      if (err || !result) return
      try {
        const raw = JSON.parse(result as string) as Record<string, string>
        vars.value = Object.entries(raw)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([name, value]) => ({
            name,
            value,
            isColor: detectColor(value),
            group: groupName(name)
          }))
      } catch {}
    })
  }

  const filteredVars = computed(() => {
    const q = search.value.toLowerCase()
    if (!q) return vars.value
    return vars.value.filter(v => v.name.toLowerCase().includes(q) || v.value.toLowerCase().includes(q))
  })

  const groupedVars = computed(() => {
    const map = new Map<string, CssVar[]>()
    for (const v of filteredVars.value) {
      const list = map.get(v.group) ?? []
      list.push(v)
      map.set(v.group, list)
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b))
  })

  async function copyVar(name: string) {
    await navigator.clipboard.writeText(`var(${name})`)
    copiedVar.value = name
    setTimeout(() => (copiedVar.value = ''), 1500)
  }
</script>

<style scoped>
  .vars-tool {
    display: flex;
    flex-direction: column;
    gap: 12px;
    height: 100%;
  }

  /* Controls */
  .controls {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .search-input {
    flex: 1;
    padding: 7px 10px;
    background: var(--color-bp-surface);
    border: 1px solid var(--color-bp-border);
    border-radius: var(--radius-tool);
    color: var(--color-bp-text);
    font-size: 12px;
    outline: none;
    transition: border-color 0.15s;
  }

  .search-input:focus {
    border-color: var(--color-bp-accent);
  }

  .count-badge {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--color-bp-muted);
    white-space: nowrap;
  }

  /* Empty */
  .empty {
    padding: 20px;
    text-align: center;
    font-size: 12px;
    color: var(--color-bp-muted);
    border: 1px dashed var(--color-bp-border);
    border-radius: var(--radius-panel);
    line-height: 1.6;
  }

  .empty strong {
    color: var(--color-bp-text);
  }

  /* List */
  .vars-list {
    flex: 1;
    overflow-y: auto;
    border: 1px solid var(--color-bp-border);
    border-radius: var(--radius-panel);
    overflow: hidden;
  }

  .group-header {
    padding: 5px 10px;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--color-bp-muted);
    background: var(--color-bp-void);
    border-bottom: 1px solid var(--color-bp-border);
    position: sticky;
    top: 0;
  }

  .var-row {
    display: grid;
    grid-template-columns: 16px 1fr 1fr auto;
    align-items: center;
    gap: 8px;
    padding: 5px 10px;
    font-size: 11px;
    font-family: var(--font-mono);
    background: var(--color-bp-surface);
    border-bottom: 1px solid rgba(30, 58, 95, 0.4);
    cursor: pointer;
    transition: background 0.1s;
    min-height: 28px;
  }

  .var-row:hover {
    background: rgba(37, 99, 235, 0.07);
  }

  .var-row__swatch {
    width: 12px;
    height: 12px;
    border-radius: 3px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    flex-shrink: 0;
  }

  .var-row__icon {
    color: var(--color-bp-dim);
    font-size: 10px;
    text-align: center;
  }

  .var-row__name {
    color: var(--color-bp-accent);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 10px;
  }

  .var-row__value {
    color: var(--color-bp-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 10px;
    text-align: right;
  }

  .var-row__copied {
    color: #34d399;
    font-size: 11px;
    font-weight: 600;
  }

  /* Buttons */
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 12px;
    border-radius: var(--radius-tool);
    font-size: 12px;
    font-weight: 500;
    border: 1px solid transparent;
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;
  }

  .btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .btn__icon {
    width: 14px;
    height: 14px;
  }

  .btn--primary {
    background: rgba(37, 99, 235, 0.15);
    border-color: rgba(37, 99, 235, 0.4);
    color: var(--color-bp-accent);
  }

  .btn--primary:hover:not(:disabled) {
    background: rgba(37, 99, 235, 0.25);
  }
</style>
