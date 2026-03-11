import { ref, computed, reactive } from 'vue'
import type { ToolMeta } from '../types/tools'

// ── Tool imports ─────────────────────────────────────────────────────────────
// To add a new tool: import its component and push an entry to TOOLS below.
import RulersTool from '../components/tools/RulersTool.vue'
import GcWidgetInspector from '../components/tools/GcWidgetInspector.vue'
import TailwindInspectorTool from '../components/tools/TailwindInspectorTool.vue'
import BreakpointTool from '../components/tools/BreakpointTool.vue'
import SpacingTool from '../components/tools/SpacingTool.vue'
import ColorPickerTool from '../components/tools/ColorPickerTool.vue'
import CssVarsTool from '../components/tools/CssVarsTool.vue'

// ── Registry ──────────────────────────────────────────────────────────────────
const TOOLS: ToolMeta[] = [
  // ─ Page overlays ───────────────────────────────────────────────────────────
  {
    id: 'rulers',
    label: 'Rulers',
    description: 'Drag horizontal and vertical guide lines onto any page.',
    category: 'page',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2" y="8" width="20" height="8" rx="1"/>
      <line x1="6"  y1="8"  x2="6"  y2="11"/>
      <line x1="10" y1="8"  x2="10" y2="12"/>
      <line x1="14" y1="8"  x2="14" y2="11"/>
      <line x1="18" y1="8"  x2="18" y2="12"/>
    </svg>`,
    component: RulersTool
  },

  // ─ Inspect ─────────────────────────────────────────────────────────────────
  {
    id: 'tailwind-inspector',
    label: 'TW Inspect',
    description: 'Hover over elements to see their Tailwind utility classes.',
    category: 'inspect',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="11" cy="11" r="8"/>
      <line x1="21" y1="21" x2="16.65" y2="16.65"/>
      <line x1="11" y1="8"  x2="11" y2="14"/>
      <line x1="8"  y1="11" x2="14" y2="11"/>
    </svg>`,
    component: TailwindInspectorTool
  },
  {
    id: 'breakpoint',
    label: 'Breakpoint',
    description: 'Live Tailwind breakpoint indicator for the inspected page.',
    category: 'inspect',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2"  y="6"  width="20" height="12" rx="2"/>
      <line x1="8"  y1="6" x2="8"  y2="18"/>
      <line x1="16" y1="6" x2="16" y2="18"/>
    </svg>`,
    component: BreakpointTool
  },
  {
    id: 'css-vars',
    label: 'CSS Vars',
    description: 'Extract and inspect all CSS custom properties from the page.',
    category: 'inspect',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="4 6 8 12 4 18"/>
      <line x1="12" y1="6" x2="20" y2="6"/>
      <line x1="12" y1="12" x2="20" y2="12"/>
      <line x1="12" y1="18" x2="20" y2="18"/>
    </svg>`,
    component: CssVarsTool
  },

  // ─ Gamechanger ─────────────────────────────────────────────────────────────
  {
    id: 'gc-widget-inspector',
    label: 'Widgets',
    description: 'Scan and highlight Gamechanger widgets on the page via widgettype attributes.',
    category: 'gc',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <path d="M3 9h18M9 21V9"/>
    </svg>`,
    component: GcWidgetInspector
  },

  // ─ Convert ─────────────────────────────────────────────────────────────────
  {
    id: 'spacing',
    label: 'Spacing',
    description: 'Tailwind spacing scale reference with px ↔ rem converter.',
    category: 'convert',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <line x1="3" y1="12" x2="21" y2="12"/>
      <line x1="3" y1="6"  x2="3"  y2="18"/>
      <line x1="21" y1="6" x2="21" y2="18"/>
      <line x1="12" y1="9" x2="12" y2="15"/>
    </svg>`,
    component: SpacingTool
  },
  {
    id: 'color-picker',
    label: 'Color',
    description: 'Pick colours from any page, convert between formats, find nearest Tailwind class.',
    category: 'convert',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="13.5" cy="6.5" r="2.5"/>
      <circle cx="6.5"  cy="13.5" r="2.5"/>
      <circle cx="17.5" cy="17.5" r="2.5"/>
      <line x1="10" y1="8" x2="16" y2="15" opacity=".4"/>
    </svg>`,
    component: ColorPickerTool
  }
]

// ── Reactive state ─────────────────────────────────────────────────────────────
const activeTool = ref<string>(TOOLS[0]?.id ?? '')

/** Set of tool IDs currently active/running on the page */
const runningTools = reactive(new Set<string>())

// ── Composable ────────────────────────────────────────────────────────────────
export function useToolRegistry() {
  const tools = computed(() => TOOLS)

  const currentTool = computed(() => TOOLS.find(t => t.id === activeTool.value) ?? null)

  const byCategory = computed(() => {
    const map = new Map<string, ToolMeta[]>()
    for (const tool of TOOLS) {
      const list = map.get(tool.category) ?? []
      list.push(tool)
      map.set(tool.category, list)
    }
    return map
  })

  function setActiveTool(id: string) {
    if (TOOLS.find(t => t.id === id)) {
      activeTool.value = id
    }
  }

  /** Called by tool components to register or clear their running state */
  function setToolRunning(id: string, running: boolean) {
    if (running) runningTools.add(id)
    else runningTools.delete(id)
  }

  return { tools, currentTool, byCategory, activeTool, runningTools, setActiveTool, setToolRunning }
}
