type WidgetEntry = {
  el: HTMLElement
  overlay: HTMLElement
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

  // ── Private ───────────────────────────────────────────────────────────────

  private makeTooltip(): HTMLElement {
    const el = document.createElement('div')
    el.style.cssText = [
      'position:fixed',
      'z-index:2147483647',
      'pointer-events:none',
      'display:none',
      'padding:8px 10px',
      'background:#0a1628',
      'border:1px solid rgba(56,189,248,0.4)',
      'border-radius:6px',
      'font-family:ui-monospace,monospace',
      'font-size:10px',
      'line-height:1.65',
      'color:#94a3b8',
      'max-width:300px',
      'box-shadow:0 4px 24px rgba(0,0,0,0.65)',
      'word-break:break-word',
    ].join(';')
    return el
  }

  private scanAndBuild() {
    const container = document.querySelector('.' + CSS.escape('@container/page')) as HTMLElement | null
    if (!container) return

    for (const el of container.querySelectorAll<HTMLElement>('[widgettype]')) {
      const overlay = document.createElement('div')
      overlay.style.cssText = [
        'position:fixed',
        'box-sizing:border-box',
        'pointer-events:auto',
        'border:1.5px solid rgba(56,189,248,0.55)',
        'background:rgba(37,99,235,0.06)',
        'border-radius:3px',
        'z-index:2147483640',
        'overflow:visible',
      ].join(';')

      // Widget type chip label
      const chip = document.createElement('div')
      chip.textContent = el.getAttribute('widgettype') || '?'
      chip.style.cssText = [
        'position:absolute',
        'top:-1px',
        'left:-1px',
        'padding:1px 7px',
        'background:rgba(10,22,40,0.96)',
        'border:1px solid rgba(56,189,248,0.45)',
        'border-radius:3px 0 3px 0',
        'color:#38bdf8',
        'font-family:ui-monospace,monospace',
        'font-size:10px',
        'font-weight:700',
        'white-space:nowrap',
        'pointer-events:none',
        'letter-spacing:0.04em',
      ].join(';')
      overlay.appendChild(chip)

      overlay.addEventListener('mouseenter', () => {
        overlay.style.background = 'rgba(37,99,235,0.14)'
        overlay.style.borderColor = 'rgba(56,189,248,0.9)'
        if (this.tooltip) {
          this.tooltip.innerHTML = this.buildTooltip(el)
          this.tooltip.style.display = 'block'
        }
      })
      overlay.addEventListener('mousemove', (e) => {
        if (!this.tooltip) return
        const tw = this.tooltip.offsetWidth || 300
        const th = this.tooltip.offsetHeight || 120
        this.tooltip.style.left = Math.min(e.clientX + 16, window.innerWidth - tw - 8) + 'px'
        this.tooltip.style.top = Math.min(e.clientY + 16, window.innerHeight - th - 8) + 'px'
      })
      overlay.addEventListener('mouseleave', () => {
        overlay.style.background = 'rgba(37,99,235,0.06)'
        overlay.style.borderColor = 'rgba(56,189,248,0.55)'
        if (this.tooltip) this.tooltip.style.display = 'none'
      })

      document.body.appendChild(overlay)
      this.entries.push({ el, overlay })
    }
  }

  private buildTooltip(el: HTMLElement): string {
    const parts: string[] = []

    const wt = el.getAttribute('widgettype')
    if (wt) {
      parts.push(`<div style="color:#38bdf8;font-weight:700;font-size:11px;margin-bottom:6px">${wt}</div>`)
    }

    // Non-class, non-widgettype attrs
    const skipped = new Set(['class', 'widgettype'])
    const extras = el.getAttributeNames().filter(a => !skipped.has(a))
    for (const name of extras) {
      const raw = el.getAttribute(name) || ''
      const val = raw.length > 60 ? raw.slice(0, 60) + '…' : raw
      const color = name.startsWith('data-') ? '#fbbf24' : '#a78bfa'
      parts.push(`<div><span style="color:${color}">${name}:</span> ${val}</div>`)
    }

    const r = el.getBoundingClientRect()
    parts.push(
      `<div style="margin-top:5px;padding-top:5px;border-top:1px solid rgba(56,189,248,0.15);color:#475569;font-size:9px">` +
        `${el.tagName.toLowerCase()} · ${Math.round(r.width)}×${Math.round(r.height)} · scroll(${Math.round(r.x + scrollX)}, ${Math.round(r.y + scrollY)})` +
      `</div>`,
    )

    return parts.join('')
  }

  private startLoop() {
    const tick = () => {
      if (!this.active) return
      for (const { el, overlay } of this.entries) {
        const r = el.getBoundingClientRect()
        if (r.width === 0 && r.height === 0) {
          overlay.style.display = 'none'
          continue
        }
        overlay.style.display = 'block'
        overlay.style.left = r.left + 'px'
        overlay.style.top = r.top + 'px'
        overlay.style.width = r.width + 'px'
        overlay.style.height = r.height + 'px'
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
