type WidgetEntry = {
  el: HTMLElement
  overlay: HTMLElement
  dimEl: HTMLElement
}

const COLORS = ['#38bdf8', '#60a5fa', '#818cf8', '#a78bfa', '#c084fc', '#67e8f9', '#7dd3fc', '#93c5fd']

function widgetColor(wt: string): string {
  let h = 0
  for (let i = 0; i < wt.length; i++) h = (h * 31 + wt.charCodeAt(i)) >>> 0
  return COLORS[h % COLORS.length]
}

export class GcInspectorController {
  private active = false
  private entries: WidgetEntry[] = []
  private tooltip: HTMLElement | null = null
  private rafId: number | null = null

  toggle() {
    this.active ? this.disable() : this.enable()
  }

  enable() {
    this.active = true
    this.tooltip = this.makeTooltip()
    document.body.appendChild(this.tooltip)
    this.scanAndBuild()
    this.startLoop()
  }

  disable() {
    this.active = false
    this.stopLoop()
    for (const { overlay } of this.entries) overlay.remove()
    this.entries = []
    this.tooltip?.remove()
    this.tooltip = null
  }

  private makeTooltip(): HTMLElement {
    const el = document.createElement('div')
    el.style.cssText = [
      'position:fixed',
      'z-index:2147483647',
      'pointer-events:none',
      'display:none',
      'padding:10px 12px',
      'background:#07111f',
      'border:1px solid rgba(56,189,248,0.35)',
      'border-radius:6px',
      'font-family:ui-monospace,monospace',
      'font-size:10px',
      'line-height:1.7',
      'color:#94a3b8',
      'max-width:300px',
      'box-shadow:0 8px 32px rgba(0,0,0,0.7)',
      'word-break:break-word'
    ].join(';')
    return el
  }

  private scanAndBuild() {
    const container = document.querySelector('.' + CSS.escape('@container/page')) as HTMLElement | null
    if (!container) return

    for (const el of container.querySelectorAll<HTMLElement>('[widgettype]')) {
      const wt = el.getAttribute('widgettype') || '?'
      const color = widgetColor(wt)

      const overlay = document.createElement('div')
      overlay.style.cssText = [
        'position:fixed',
        'box-sizing:border-box',
        'pointer-events:auto',
        `border:1.5px solid ${color}44`,
        `background:${color}08`,
        'border-radius:4px',
        'z-index:2147483640',
        'overflow:hidden',
        'display:flex',
        'flex-direction:column',
        'transition:border-color 0.12s,background 0.12s'
      ].join(';')

      // Header bar: dark navy base, color accent as left border stripe
      const header = document.createElement('div')
      header.style.cssText = [
        'display:flex',
        'align-items:center',
        'justify-content:space-between',
        'gap:8px',
        'padding:0 8px 0 10px',
        'height:22px',
        'min-height:22px',
        'background:rgba(7,13,26,0.88)',
        `border-left:3px solid ${color}`,
        'border-bottom:1px solid rgba(255,255,255,0.06)',
        'pointer-events:none',
        'flex-shrink:0'
      ].join(';')

      const nameEl = document.createElement('span')
      nameEl.textContent = wt
      nameEl.style.cssText = [
        'color:#e2e8f0',
        'font-family:ui-monospace,monospace',
        'font-size:10px',
        'font-weight:600',
        'letter-spacing:0.04em',
        'white-space:nowrap',
        'overflow:hidden',
        'text-overflow:ellipsis'
      ].join(';')

      const dimEl = document.createElement('span')
      dimEl.style.cssText = [
        'color:#475569',
        'font-family:ui-monospace,monospace',
        'font-size:9px',
        'white-space:nowrap',
        'flex-shrink:0',
        'pointer-events:none'
      ].join(';')

      header.appendChild(nameEl)
      header.appendChild(dimEl)
      overlay.appendChild(header)

      // Watermark label centered in body area
      const watermark = document.createElement('div')
      watermark.textContent = wt.toUpperCase()
      watermark.style.cssText = [
        'position:absolute',
        'top:50%',
        'left:50%',
        'transform:translate(-50%,-50%) translateY(11px)',
        `color:${color}18`,
        'font-family:ui-monospace,monospace',
        'font-size:13px',
        'font-weight:900',
        'letter-spacing:0.12em',
        'white-space:nowrap',
        'pointer-events:none',
        'user-select:none'
      ].join(';')
      overlay.appendChild(watermark)

      overlay.addEventListener('mouseenter', () => {
        overlay.style.borderColor = color + '88'
        overlay.style.background = color + '12'
        if (this.tooltip) {
          this.tooltip.innerHTML = this.buildTooltip(el, color)
          this.tooltip.style.display = 'block'
        }
      })
      overlay.addEventListener('mousemove', e => {
        if (!this.tooltip) return
        const OFFSET = 16
        const tw = this.tooltip.offsetWidth || 300
        const th = this.tooltip.offsetHeight || 120
        const x = e.clientX + OFFSET + tw > window.innerWidth ? e.clientX - tw - OFFSET : e.clientX + OFFSET
        const y = e.clientY + OFFSET + th > window.innerHeight ? e.clientY - th - OFFSET : e.clientY + OFFSET
        this.tooltip.style.left = Math.max(4, x) + 'px'
        this.tooltip.style.top = Math.max(4, y) + 'px'
      })
      overlay.addEventListener('mouseleave', () => {
        overlay.style.borderColor = color + '44'
        overlay.style.background = color + '08'
        if (this.tooltip) this.tooltip.style.display = 'none'
      })

      document.body.appendChild(overlay)
      this.entries.push({ el, overlay, dimEl })
    }
  }

  private prettyAttr(raw: string): string {
    if (raw === '[object Object]' || raw === '[object object]') return '<em style="color:#475569">non-serialized object</em>'
    if ((raw[0] === '{' || raw[0] === '[') && raw.length <= 500) {
      try {
        return JSON.stringify(JSON.parse(raw)).slice(0, 80)
      } catch {}
    }
    return raw.length > 70 ? raw.slice(0, 70) + '…' : raw
  }

  private buildTooltip(el: HTMLElement, color: string): string {
    const parts: string[] = []
    const wt = el.getAttribute('widgettype')

    if (wt) {
      parts.push(`<div style="color:${color};font-weight:700;font-size:11px;margin-bottom:7px;letter-spacing:0.05em">${wt}</div>`)
    }

    const skipped = new Set(['class', 'widgettype'])
    const extras = el.getAttributeNames().filter(a => !skipped.has(a))
    if (extras.length) {
      for (const name of extras) {
        const raw = el.getAttribute(name) ?? ''
        const c = name.startsWith('data-') ? '#7dd3fc' : '#a78bfa'
        parts.push(`<div><span style="color:${c}">${name}:</span> ${this.prettyAttr(raw)}</div>`)
      }
      parts.push('<div style="height:1px;background:rgba(56,189,248,0.1);margin:6px 0"></div>')
    }

    const r = el.getBoundingClientRect()
    parts.push(
      `<div style="color:#475569;font-size:9px">${el.tagName.toLowerCase()} · ${Math.round(r.width)}×${Math.round(r.height)}px · @(${Math.round(r.x + scrollX)}, ${Math.round(r.y + scrollY)})</div>`
    )

    return parts.join('')
  }

  private startLoop() {
    const tick = () => {
      if (!this.active) return
      for (const { el, overlay, dimEl } of this.entries) {
        const r = el.getBoundingClientRect()
        if (r.width === 0 && r.height === 0) {
          overlay.style.display = 'none'
          continue
        }
        overlay.style.display = 'flex'
        overlay.style.left = r.left + 'px'
        overlay.style.top = r.top + 'px'
        overlay.style.width = r.width + 'px'
        overlay.style.height = r.height + 'px'
        dimEl.textContent = `${Math.round(r.width)}×${Math.round(r.height)}`
      }
      this.rafId = requestAnimationFrame(tick)
    }
    this.rafId = requestAnimationFrame(tick)
  }

  private stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
  }
}
