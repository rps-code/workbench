type WidgetEntry = {
  el: HTMLElement
  overlay: HTMLElement
}

const COLOURS = ['#38bdf8', '#60a5fa', '#818cf8', '#a78bfa', '#c084fc', '#67e8f9', '#7dd3fc', '#93c5fd']

function widgetColour(wt: string): string {
  let h = 0
  for (let i = 0; i < wt.length; i++) h = (h * 31 + wt.charCodeAt(i)) >>> 0
  return COLOURS[h % COLOURS.length]
}

export class GcInspectorController {
  private active = false
  private entries: WidgetEntry[] = []
  private rafId: number | null = null

  toggle() {
    this.active ? this.disable() : this.enable()
  }

  enable() {
    this.active = true
    this.scanAndBuild()
    this.startLoop()
  }

  disable() {
    this.active = false
    this.stopLoop()
    for (const { overlay } of this.entries) overlay.remove()
    this.entries = []
  }

  private scanAndBuild() {
    const container = document.querySelector('.' + CSS.escape('@container/page')) as HTMLElement | null
    if (!container) return

    for (const el of container.querySelectorAll<HTMLElement>('[widgettype]')) {
      const wt = el.getAttribute('widgettype') || '?'
      const colour = widgetColour(wt)

      const overlay = document.createElement('div')
      overlay.style.cssText = [
        'position:fixed',
        'box-sizing:border-box',
        'pointer-events:auto',
        `border:1.5px solid ${colour}44`,
        `background:${colour}08`,
        'border-radius:4px',
        'z-index:2147483640',
        'overflow:hidden',
        'display:flex',
        'flex-direction:column',
        'transition:border-color 0.12s,background 0.12s'
      ].join(';')

      // Header bar: dark navy base, colour accent as left border stripe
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
        `border-left:3px solid ${colour}`,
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

      header.appendChild(nameEl)
      overlay.appendChild(header)

      // Watermark label centered in body area
      const watermark = document.createElement('div')
      watermark.textContent = wt.toUpperCase()
      watermark.style.cssText = [
        'position:absolute',
        'top:50%',
        'left:50%',
        'transform:translate(-50%,-50%) translateY(11px)',
        `color:${colour}18`,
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
        overlay.style.borderColor = colour + '88'
        overlay.style.background = colour + '12'
      })
      overlay.addEventListener('mouseleave', () => {
        overlay.style.borderColor = colour + '44'
        overlay.style.background = colour + '08'
      })

      document.body.appendChild(overlay)
      this.entries.push({ el, overlay })
    }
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
        overlay.style.display = 'flex'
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
