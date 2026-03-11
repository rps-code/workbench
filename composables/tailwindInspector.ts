// ── Types ─────────────────────────────────────────────────────────────────────
interface ParsedClass {
  raw: string
  base: string
  variants: string[]
  category: string
}

// ── Variant detection ─────────────────────────────────────────────────────────
const STATE_VARIANTS = new Set([
  'hover',
  'focus',
  'active',
  'visited',
  'checked',
  'disabled',
  'group-hover',
  'peer',
  'focus-within',
  'focus-visible',
  'placeholder',
  'before',
  'after',
  'first',
  'last',
  'odd',
  'even',
  'empty',
  'not',
  'enabled',
  'required',
  'invalid'
])
const MOTION_VARIANTS = new Set(['motion-safe', 'motion-reduce', 'print'])
const DARK_VARIANTS = new Set(['dark'])
const RESP_VARIANTS = new Set(['sm', 'md', 'lg', 'xl', '2xl', 'xs', '3xl', 'portrait', 'landscape'])

type VariantGroup = 'responsive' | 'state' | 'dark' | 'motion' | 'other'

function classifyVariant(v: string): VariantGroup {
  if (RESP_VARIANTS.has(v)) return 'responsive'
  if (STATE_VARIANTS.has(v)) return 'state'
  if (DARK_VARIANTS.has(v)) return 'dark'
  if (MOTION_VARIANTS.has(v)) return 'motion'
  return 'other'
}

// ── Tailwind class patterns ───────────────────────────────────────────────────
// [pattern, category, chip-colour]
const CLASS_PATTERNS: Array<[RegExp, string, string]> = [
  // Layout & position
  [/^(block|inline-block|inline|flex|inline-flex|grid|inline-grid|hidden|contents|flow-root|table|table-cell|table-row)$/, 'display', '#38bdf8'],
  [/^(static|fixed|absolute|relative|sticky)$/, 'position', '#38bdf8'],
  [/^(inset|top|right|bottom|left)-/, 'inset', '#38bdf8'],
  [/^z-/, 'z-index', '#38bdf8'],
  [/^(overflow|overscroll)(-[xy])?-/, 'overflow', '#38bdf8'],
  [/^(container|mx-auto|aspect-)/, 'layout', '#38bdf8'],

  // Flex / Grid
  [/^flex-/, 'flex', '#38bdf8'],
  [/^(grow|shrink)(-\d)?$/, 'flex', '#38bdf8'],
  [/^(self|justify-self|place-self)-/, 'alignment', '#38bdf8'],
  [/^(items|justify|content|place)-/, 'alignment', '#38bdf8'],
  [/^gap(-[xy])?-/, 'gap', '#38bdf8'],
  [/^order-/, 'order', '#38bdf8'],
  [/^grid-(cols|rows|flow)-/, 'grid', '#38bdf8'],
  [/^(col|row)(-span|-start|-end)?-/, 'grid-area', '#38bdf8'],

  // Spacing
  [/^[mp][xytrbl]?-/, 'spacing', '#34d399'],
  [/^space-[xy]-/, 'space', '#34d399'],

  // Sizing
  [/^(w|h|min-w|min-h|max-w|max-h|size)-/, 'sizing', '#fbbf24'],

  // Typography
  [/^text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)$/, 'font-size', '#a78bfa'],
  [/^text-\[/, 'font-size', '#a78bfa'],
  [/^(font-thin|font-extralight|font-light|font-normal|font-medium|font-semibold|font-bold|font-extrabold|font-black)$/, 'font-weight', '#a78bfa'],
  [/^font-(sans|serif|mono)$/, 'font-family', '#a78bfa'],
  [/^(italic|not-italic)$/, 'font-style', '#a78bfa'],
  [/^tracking-/, 'tracking', '#a78bfa'],
  [/^leading-/, 'leading', '#a78bfa'],
  [/^text-(left|center|right|justify|start|end)$/, 'text-align', '#a78bfa'],
  [/^(uppercase|lowercase|capitalize|normal-case)$/, 'text-transform', '#a78bfa'],
  [/^(underline|overline|line-through|no-underline)$/, 'text-deco', '#a78bfa'],
  [/^(antialiased|subpixel-antialiased)$/, 'smoothing', '#a78bfa'],
  [/^(truncate|text-ellipsis|text-clip|break-|whitespace-|line-clamp-)/, 'text-wrap', '#a78bfa'],
  [/^list-/, 'list', '#a78bfa'],

  // Colours
  [/^text-(?!xs|sm|base|lg|xl|\d|left|center|right|justify|start|end|ellipsis|clip)/, 'text-color', '#fb923c'],
  [/^bg-(?!blend|clip|origin|size|repeat|position|attachment|gradient|none|auto|cover|contain)/, 'background', '#fb923c'],
  [/^bg-\[/, 'background', '#fb923c'],
  [/^(from|via|to)-/, 'gradient', '#fb923c'],
  [/^bg-gradient-/, 'gradient', '#fb923c'],
  [/^fill-/, 'fill', '#fb923c'],
  [/^stroke-(?!\d)/, 'stroke', '#fb923c'],

  // Borders
  [/^rounded(-[a-z]+)*$|^rounded$/, 'radius', '#f472b6'],
  [/^border(-[trblse])?(-\d+)?$|^border$/, 'border-w', '#f472b6'],
  [/^border-(solid|dashed|dotted|double|hidden|none)$/, 'border-style', '#f472b6'],
  [/^border(-[trblse])?-(?!0|\d|solid|dashed|dotted|double|none|opacity)/, 'border-color', '#f472b6'],
  [/^(outline|ring|ring-offset)-/, 'ring', '#f472b6'],
  [/^divide-/, 'divide', '#f472b6'],

  // Effects
  [/^shadow(-[a-z]+)?$/, 'shadow', '#94a3b8'],
  [/^opacity-/, 'opacity', '#94a3b8'],
  [/^(blur|brightness|contrast|drop-shadow|grayscale|hue-rotate|invert|saturate|sepia|backdrop-)/, 'filter', '#94a3b8'],
  [/^(mix-blend|bg-blend)-/, 'blend', '#94a3b8'],

  // Transforms / Animation
  [/^(scale|rotate|translate|skew|transform|origin)-/, 'transform', '#94a3b8'],
  [/^transition(-[a-z]+)?$|^(duration|ease|delay)-/, 'transition', '#94a3b8'],
  [/^animate-/, 'animation', '#94a3b8'],

  // Interactivity
  [/^cursor-/, 'cursor', '#94a3b8'],
  [/^(pointer-events|touch-action|select|resize|scroll|snap)-/, 'interaction', '#94a3b8'],
  [/^(appearance|accent-color|caret)-/, 'form', '#94a3b8'],

  // A11y
  [/^(sr-only|not-sr-only)$/, 'a11y', '#94a3b8'],

  // Arbitrary values
  [/\[.+\]/, 'arbitrary', '#64748b']
]

function categoriseClass(base: string): [string, string] {
  for (const [pattern, cat, color] of CLASS_PATTERNS) {
    if (pattern.test(base)) return [cat, color]
  }
  return ['other', '#64748b']
}

function parseClass(raw: string): ParsedClass {
  const parts = raw.split(':')
  const base = parts.pop() ?? raw
  const variants = parts
  const [category] = categoriseClass(base)
  return { raw, base, variants, category }
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function colorSwatch(color: string): string {
  return `<span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${color};border:1px solid rgba(255,255,255,0.15);margin-right:4px;vertical-align:middle;flex-shrink:0;"></span>`
}

function chip(cls: ParsedClass, catColor: string): string {
  const vp = cls.variants.length ? `<span style="color:#475569;margin-right:2px;">${cls.variants.join(':')}:</span>` : ''
  return `<span style="display:inline-flex;align-items:center;padding:2px 6px;margin:2px 3px 2px 0;border-radius:4px;font-size:10.5px;line-height:1.5;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);color:${catColor};white-space:nowrap;" title="${cls.raw}">${vp}${cls.base}</span>`
}

const SEP = `<div style="height:1px;background:linear-gradient(90deg,transparent,rgba(37,99,235,0.3) 20%,rgba(37,99,235,0.3) 80%,transparent);margin:7px 0;"></div>`

function catHeader(label: string): string {
  return `<div style="font-size:8.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#334155;margin-bottom:3px;">${label}</div>`
}

// ── Controller ────────────────────────────────────────────────────────────────
export class TailwindInspectorController {
  private active = false
  private tooltip: HTMLElement | null = null
  private highlight: HTMLElement | null = null
  private lastTarget: Element | null = null

  private boundMove: (e: MouseEvent) => void
  private boundLeave: (e: MouseEvent) => void

  constructor() {
    this.boundMove = this.onMove.bind(this)
    this.boundLeave = this.onLeave.bind(this)
    this.createTooltip()
    this.createHighlight()
  }

  private createTooltip() {
    this.tooltip = document.createElement('div')
    this.tooltip.id = '__wb-tw-tooltip'
    Object.assign(this.tooltip.style, {
      position: 'fixed',
      zIndex: '2147483646',
      pointerEvents: 'none',
      display: 'none',
      maxWidth: '420px',
      minWidth: '240px',
      background: 'rgba(7,13,26,0.97)',
      border: '1px solid rgba(37,99,235,0.55)',
      borderRadius: '8px',
      boxShadow: '0 12px 40px rgba(0,0,0,0.7), 0 0 0 1px rgba(56,189,248,0.06)',
      fontFamily: 'JetBrains Mono, ui-monospace, monospace',
      fontSize: '11px',
      color: '#e2e8f0',
      padding: '11px 13px',
      backdropFilter: 'blur(10px)',
      lineHeight: '1.5'
    })
    document.documentElement.appendChild(this.tooltip)
  }

  private createHighlight() {
    this.highlight = document.createElement('div')
    this.highlight.id = '__wb-tw-highlight'
    Object.assign(this.highlight.style, {
      position: 'fixed',
      zIndex: '2147483645',
      pointerEvents: 'none',
      display: 'none',
      border: '1.5px solid rgba(56,189,248,0.75)',
      background: 'rgba(56,189,248,0.045)',
      boxSizing: 'border-box',
      borderRadius: '2px'
    })
    document.documentElement.appendChild(this.highlight)
  }

  toggle() {
    this.active ? this.disable() : this.enable()
  }

  enable() {
    this.active = true
    document.addEventListener('mousemove', this.boundMove, { capture: true, passive: true })
    document.addEventListener('mouseleave', this.boundLeave, { capture: true, passive: true })
    document.documentElement.style.cursor = 'crosshair'
  }

  disable() {
    this.active = false
    document.removeEventListener('mousemove', this.boundMove, true)
    document.removeEventListener('mouseleave', this.boundLeave, true)
    document.documentElement.style.cursor = ''
    if (this.tooltip) this.tooltip.style.display = 'none'
    if (this.highlight) this.highlight.style.display = 'none'
    this.lastTarget = null
  }

  private onMove(e: MouseEvent) {
    const target = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
    if (!target || target === this.tooltip || target === this.highlight) return
    if (target !== this.lastTarget) {
      this.lastTarget = target
      this.renderTooltip(target)
      this.updateHighlight(target)
    }
    this.positionTooltip(e.clientX, e.clientY)
  }

  private onLeave() {
    if (this.tooltip) this.tooltip.style.display = 'none'
    if (this.highlight) this.highlight.style.display = 'none'
    this.lastTarget = null
  }

  private updateHighlight(el: HTMLElement) {
    if (!this.highlight) return
    const r = el.getBoundingClientRect()
    Object.assign(this.highlight.style, {
      display: '',
      top: `${r.top}px`,
      left: `${r.left}px`,
      width: `${r.width}px`,
      height: `${r.height}px`
    })
  }

  private positionTooltip(mx: number, my: number) {
    if (!this.tooltip) return
    const tw = this.tooltip.offsetWidth || 300
    const th = this.tooltip.offsetHeight || 150
    const GAP = 18
    let x = mx + GAP
    let y = my + GAP
    if (x + tw > window.innerWidth) x = mx - tw - GAP
    if (y + th > window.innerHeight) y = my - th - GAP
    if (x < 4) x = 4
    if (y < 4) y = 4
    this.tooltip.style.left = `${x}px`
    this.tooltip.style.top = `${y}px`
  }

  private renderTooltip(el: HTMLElement) {
    if (!this.tooltip) return

    const rawClasses = Array.from(el.classList)
    const parsed = rawClasses.map(parseClass)
    const cs = window.getComputedStyle(el)
    const rect = el.getBoundingClientRect()
    const tag = el.tagName.toLowerCase()
    const idStr = el.id ? ` <span style="color:#a78bfa;">#${el.id}</span>` : ''

    // Split base vs variant classes
    const baseClasses = parsed.filter(c => c.variants.length === 0)
    const variantClasses = parsed.filter(c => c.variants.length > 0)

    // Group base classes by category
    const grouped = new Map<string, { classes: ParsedClass[]; color: string }>()
    for (const c of baseClasses) {
      const [cat, color] = categoriseClass(c.base)
      if (!grouped.has(cat)) grouped.set(cat, { classes: [], color })
      grouped.get(cat)!.classes.push(c)
    }

    // Group variant classes
    const VGROUP_META: Record<VariantGroup, { label: string; color: string }> = {
      responsive: { label: 'Responsive', color: '#38bdf8' },
      state: { label: 'State variants', color: '#a78bfa' },
      dark: { label: 'Dark mode', color: '#64748b' },
      motion: { label: 'Motion', color: '#94a3b8' },
      other: { label: 'Other variants', color: '#e2e8f0' }
    }
    const byVariantGroup = new Map<string, { classes: ParsedClass[]; label: string; color: string }>()
    for (const c of variantClasses) {
      const vg = classifyVariant(c.variants[0] ?? '')
      if (!byVariantGroup.has(vg)) byVariantGroup.set(vg, { classes: [], ...VGROUP_META[vg] })
      byVariantGroup.get(vg)!.classes.push(c)
    }

    // ── Computed extras ──────────────────────────────────────────────────────
    const extras: string[] = []

    const fg = cs.color
    const bg = cs.backgroundColor
    if (fg && fg !== 'rgba(0, 0, 0, 0)') {
      extras.push(
        `<div style="display:flex;align-items:center;gap:5px;margin-bottom:3px;">${colorSwatch(fg)}<span style="color:#fb923c;font-size:10px;">color</span><span style="color:#475569;font-size:10px;margin-left:2px;">${fg}</span></div>`
      )
    }
    if (bg && bg !== 'rgba(0, 0, 0, 0)') {
      extras.push(
        `<div style="display:flex;align-items:center;gap:5px;margin-bottom:3px;">${colorSwatch(bg)}<span style="color:#fb923c;font-size:10px;">bg</span><span style="color:#475569;font-size:10px;margin-left:2px;">${bg}</span></div>`
      )
    }

    const fs = cs.fontSize
    const fw = cs.fontWeight
    const lh = cs.lineHeight
    if (fs) {
      extras.push(
        `<div style="color:#64748b;font-size:10px;margin-bottom:2px;">font <span style="color:#a78bfa;">${fs}</span> / lh <span style="color:#a78bfa;">${lh}</span> · wt <span style="color:#a78bfa;">${fw}</span></div>`
      )
    }

    const disp = cs.display
    const pos = cs.position
    if (disp) {
      extras.push(
        `<div style="color:#64748b;font-size:10px;margin-bottom:2px;">display <span style="color:#38bdf8;">${disp}</span>${pos && pos !== 'static' ? ` · pos <span style="color:#38bdf8;">${pos}</span>` : ''}</div>`
      )
    }

    const pt = cs.paddingTop,
      pr = cs.paddingRight,
      pb = cs.paddingBottom,
      pl = cs.paddingLeft
    if (parseFloat(pt) || parseFloat(pr) || parseFloat(pb) || parseFloat(pl)) {
      extras.push(`<div style="color:#64748b;font-size:10px;margin-bottom:2px;">pad <span style="color:#34d399;">${pt} ${pr} ${pb} ${pl}</span></div>`)
    }

    const mt = cs.marginTop,
      mr = cs.marginRight,
      mb = cs.marginBottom,
      ml = cs.marginLeft
    if (parseFloat(mt) || parseFloat(mr) || parseFloat(mb) || parseFloat(ml)) {
      extras.push(`<div style="color:#64748b;font-size:10px;margin-bottom:2px;">margin <span style="color:#34d399;">${mt} ${mr} ${mb} ${ml}</span></div>`)
    }

    const gap = cs.gap
    if (gap && gap !== 'normal') {
      extras.push(`<div style="color:#64748b;font-size:10px;margin-bottom:2px;">gap <span style="color:#38bdf8;">${gap}</span></div>`)
    }

    // ── Build HTML ──────────────────────────────────────────────────────────
    let html = `<div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:8px;">
      <span><span style="color:#38bdf8;font-weight:700;">&lt;${tag}&gt;</span>${idStr}</span>
      <span style="color:#334155;font-size:10px;margin-left:10px;white-space:nowrap;">${Math.round(rect.width)} × ${Math.round(rect.height)}</span>
    </div>`

    if (extras.length) {
      html += `<div style="margin-bottom:6px;">${extras.join('')}</div>`
      html += SEP
    }

    if (grouped.size > 0) {
      for (const [cat, { classes, color }] of grouped) {
        html += `<div style="margin-bottom:5px;">${catHeader(cat)}<div style="display:flex;flex-wrap:wrap;">${classes.map(c => chip(c, color)).join('')}</div></div>`
      }
    } else if (!variantClasses.length) {
      html += `<div style="color:#475569;font-size:11px;font-style:italic;padding:4px 0;">No Tailwind classes detected.</div>`
    }

    if (byVariantGroup.size > 0) {
      html += SEP
      for (const [, { classes, label, color }] of byVariantGroup) {
        html += `<div style="margin-bottom:5px;">${catHeader(label)}<div style="display:flex;flex-wrap:wrap;">${classes.map(c => chip(c, color)).join('')}</div></div>`
      }
    }

    this.tooltip.innerHTML = html
    this.tooltip.style.display = ''
  }
}
