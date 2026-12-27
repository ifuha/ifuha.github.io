import { useLocation } from '@tanstack/react-router'
import {
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { reducedMotion } from '../motion.ts'
import { ReliefContext } from './context.ts'
import './relief.css'

const REST = { x: 16, y: -32, zoom: 0.7 }
/** Matches the transition in relief.css. */
const SETTLE_MS = 700
/** Pointer travel, in pixels, that turns a click into a drag. */
const SLOP = 5

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

/**
 * Lifts every element of the page off its parent, so that the document's nesting can be seen as
 * depth. Drag turns it; the wheel or a pinch zooms.
 */
export function Relief({ inert, children }: { inert: boolean; children: ReactNode }) {
  const [phase, setPhase] = useState<'off' | 'on' | 'closing'>('off')
  const scene = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const view = useRef({ ...REST })
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const travel = useRef(0)
  const scroll = useRef(0)
  const opener = useRef<Element>(null)
  const { pathname } = useLocation()

  /** `direct` follows the hand; otherwise the change is eased. */
  const place = useCallback((direct: boolean) => {
    const { style } = world.current!
    const { x, y, zoom } = view.current
    style.transition = direct ? 'none' : ''
    // Set here and not through custom properties, which every element of the page would inherit.
    style.transform = `scale(${zoom}) rotateX(${x}deg) rotateY(${y}deg)`
  }, [])

  const open = useCallback(() => {
    scroll.current = window.scrollY
    opener.current = document.activeElement
    view.current = { ...REST }
    world.current!.style.setProperty('--scroll', `${scroll.current}px`)
    place(false)
    setPhase('on')
  }, [place])

  const close = useCallback(() => {
    world.current!.style.transition = ''
    world.current!.style.transform = ''
    setPhase('closing')
  }, [])

  useEffect(() => {
    if (phase !== 'closing') return
    const timer = setTimeout(() => setPhase('off'), reducedMotion() ? 0 : SETTLE_MS)
    return () => clearTimeout(timer)
  }, [phase])

  // Out of the flow the document has no height, so its scroll position has to be put back.
  const active = phase !== 'off'
  useEffect(() => {
    if (!active) return
    return () => {
      window.scrollTo({ top: scroll.current, behavior: 'instant' })
      if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true })
    }
  }, [active])

  useEffect(() => {
    scroll.current = 0
    world.current!.style.setProperty('--scroll', '0px')
  }, [pathname])

  useEffect(() => {
    if (phase !== 'on') return
    const element = scene.current!
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    // React's wheel listeners are passive and could not stop the browser's own pinch zoom.
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      view.current.zoom = clamp(view.current.zoom * Math.exp(event.deltaY * -0.0015), 0.25, 2.5)
      place(true)
    }
    window.addEventListener('keydown', onKey)
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      window.removeEventListener('keydown', onKey)
      element.removeEventListener('wheel', onWheel)
    }
  }, [phase, place, close])

  const onPointerDown = (event: PointerEvent) => {
    if (phase !== 'on' || event.button !== 0) return
    if (pointers.current.size === 0) travel.current = 0
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
  }

  const onPointerMove = (event: PointerEvent) => {
    const last = pointers.current.get(event.pointerId)
    if (!last) return
    const now = { x: event.clientX, y: event.clientY }
    const [dx, dy] = [now.x - last.x, now.y - last.y]
    travel.current += Math.hypot(dx, dy)
    // Captured only once it is a drag: capture would take the click away from links.
    if (travel.current > SLOP) scene.current!.setPointerCapture(event.pointerId)

    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1]
    if (other) {
      const before = Math.hypot(last.x - other.x, last.y - other.y)
      const after = Math.hypot(now.x - other.x, now.y - other.y)
      if (before > 0) view.current.zoom = clamp((view.current.zoom * after) / before, 0.25, 2.5)
    } else {
      view.current.y += dx * 0.3
      view.current.x = clamp(view.current.x - dy * 0.3, -85, 85)
    }
    pointers.current.set(event.pointerId, now)
    place(true)
  }

  const onPointerEnd = (event: PointerEvent) => {
    pointers.current.delete(event.pointerId)
  }

  const onClickCapture = (event: MouseEvent) => {
    if (phase === 'off' || travel.current <= SLOP) return
    event.preventDefault()
    event.stopPropagation()
    travel.current = 0
  }

  return (
    <ReliefContext value={open}>
      <div
        ref={scene}
        inert={inert}
        className={active ? 'relief-scene' : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={onClickCapture}
        onDragStart={active ? (event) => event.preventDefault() : undefined}
      >
        <div ref={world} className={active ? 'relief-world' : undefined} data-relief={phase}>
          {children}
        </div>
      </div>
      {phase === 'on' && (
        <div className="fixed inset-x-0 bottom-4 z-5 flex justify-center">
          <button
            type="button"
            autoFocus
            onClick={close}
            className="flex cursor-pointer items-center gap-3 border-2 border-ink bg-ink px-4 py-2 font-dot text-base font-extrabold text-paper hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            2Dに戻す
            <span aria-hidden="true" className="font-mono text-micro font-normal max-sm:hidden">
              DRAG / WHEEL / ESC
            </span>
          </button>
        </div>
      )}
    </ReliefContext>
  )
}
