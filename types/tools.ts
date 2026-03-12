import type { Component } from 'vue'

export interface ToolMeta {
  id: string
  label: string
  icon: string
  description: string
  category: 'page' | 'inspect' | 'convert' | 'misc' | 'gc'
  component: Component
}
