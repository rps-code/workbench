import type { Component } from 'vue'

export interface ToolMeta {
  /** Unique ID used in routing/state */
  id: string
  /** Display name in sidebar */
  label: string
  /** SVG icon string (inline) */
  icon: string
  /** Short description shown on hover */
  description: string
  /** Visual category tag */
  category: 'page' | 'inspect' | 'convert' | 'misc' | 'gc'
  /** The Vue component to render in the tool panel */
  component: Component
}
