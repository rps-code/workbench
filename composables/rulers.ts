export type RulerAxis = 'h' | 'v'

interface RulerState {
  id: string
  axis: RulerAxis
  position: number
  el: HTMLElement
  dragging: boolean
}

const LINE_COLOUR = 'rgba(56,189,248,0.85)'
const HANDLE_COLOUR = 'rgba(14,30,64,0.95)'
const HIT = 11  // total hit area in px
const OFFSET = 5 // half of HIT, centers the 1px visual line

export class RulersController {
  private rulers: Map<string, RulerState> = new Map()
  private container: HTMLElement | null = null
  private active = false
  private counter = 0

  constructor() {
    this.createContainer()
  }

  private createContainer() {
    this.container = document.createElement('div')
    this.container.id = '__wb-rulers'
    Object.assign(this.container.style, {
      position: 'fixed',
      inset: '0',
      pointerEvents: 'none',
      zIndex: '2147483647',
      overflow: 'hidden'
    })
    document.documentElement.appendChild(this.container)
  }

  toggle() {
    this.active ? this.disable() : this.enable()
  }

  enable() {
    this.active = true
    if (this.container) this.container.style.display = ''
  }

  disable() {
    this.active = false
    if (this.container) this.container.style.display = 'none'
  }

  addRuler(axis: RulerAxis) {
    if (!this.container) return
    this.enable()

    const id = `ruler-${++this.counter}`
    const isH = axis === 'h'
    const position = isH ? window.innerHeight / 2 : window.innerWidth / 2

    const el = document.createElement('div')
    el.dataset.rulerId = id

    // Gradient draws a 1px visual line centered in the HIT-px hit area
    const hGradient = `linear-gradient(transparent ${OFFSET}px, ${LINE_COLOUR} ${OFFSET}px, ${LINE_COLOUR} ${OFFSET + 1}px, transparent ${OFFSET + 1}px)`
    const vGradient = `linear-gradient(90deg, transparent ${OFFSET}px, ${LINE_COLOUR} ${OFFSET}px, ${LINE_COLOUR} ${OFFSET + 1}px, transparent ${OFFSET + 1}px)`

    Object.assign(el.style, {
      position: 'fixed',
      pointerEvents: 'auto',
      cursor: isH ? 'ns-resize' : 'ew-resize',
      zIndex: '2147483647',
      userSelect: 'none',
      ...(isH
        ? { left: '0', width: '100%', height: `${HIT}px`, background: hGradient, top: `${position - OFFSET}px` }
        : { top: '0', height: '100%', width: `${HIT}px`, background: vGradient, left: `${position - OFFSET}px` })
    })

    const label = document.createElement('span')
    Object.assign(label.style, {
      position: 'absolute',
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: '9px',
      fontWeight: '600',
      color: '#38bdf8',
      background: HANDLE_COLOUR,
      border: '1px solid rgba(56,189,248,0.4)',
      borderRadius: '3px',
      padding: '1px 4px',
      whiteSpace: 'nowrap',
      lineHeight: '1.4',
      pointerEvents: 'none',
      ...(isH ? { left: '4px', top: '-12px' } : { top: '4px', left: `${HIT + 4}px` })
    })
    label.textContent = `${Math.round(position)}px`
    el.appendChild(label)

    const del = document.createElement('button')
    Object.assign(del.style, {
      position: 'absolute',
      fontFamily: 'sans-serif',
      fontSize: '10px',
      lineHeight: '1',
      color: '#94a3b8',
      background: HANDLE_COLOUR,
      border: '1px solid rgba(56,189,248,0.3)',
      borderRadius: '3px',
      padding: '1px 4px',
      cursor: 'pointer',
      pointerEvents: 'auto',
      ...(isH ? { right: '4px', top: '-12px' } : { bottom: '4px', left: `${HIT + 4}px` })
    })
    del.textContent = '×'
    del.title = 'Remove ruler'
    del.addEventListener('click', e => {
      e.stopPropagation()
      this.removeRuler(id)
    })
    el.appendChild(del)

    const state: RulerState = { id, axis, position, el, dragging: false }
    this.rulers.set(id, state)

    const onMouseDown = (e: MouseEvent) => {
      if ((e.target as HTMLElement) === del) return
      state.dragging = true
      e.preventDefault()

      const onMove = (ev: MouseEvent) => {
        if (!state.dragging) return
        const pos = isH ? ev.clientY : ev.clientX
        state.position = pos
        el.style[isH ? 'top' : 'left'] = `${pos - OFFSET}px`
        label.textContent = `${Math.round(pos)}px`
      }

      const onUp = () => {
        state.dragging = false
        window.removeEventListener('mousemove', onMove)
        window.removeEventListener('mouseup', onUp)
      }

      window.addEventListener('mousemove', onMove)
      window.addEventListener('mouseup', onUp)
    }

    el.addEventListener('mousedown', onMouseDown)
    this.container.appendChild(el)
  }

  removeRuler(id: string) {
    const ruler = this.rulers.get(id)
    if (ruler) {
      ruler.el.remove()
      this.rulers.delete(id)
    }
  }

  clearAll() {
    for (const ruler of this.rulers.values()) {
      ruler.el.remove()
    }
    this.rulers.clear()
  }
}
