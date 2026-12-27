import {
  type AnimationEvent,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import { type PrintPhase, PrinterSlot } from './PrinterSlot.tsx'
import { reducedMotion } from './motion.ts'

const stagger = 'lg:[animation-delay:calc(var(--index)*300ms)]'

/** Prints its children out of a slot when it first scrolls into view. Later indexes start later. `tilt` is in degrees. */
export function Printed({
  index = 0,
  tilt = 0,
  children,
}: {
  index?: number
  tilt?: number
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<PrintPhase>(() => (reducedMotion() ? 'done' : 'waiting'))

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setPhase((current) => (current === 'waiting' ? 'printing' : current))
        observer.disconnect()
      },
      { threshold: 0.15 },
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  const finish = (event: AnimationEvent) => {
    if (event.target === event.currentTarget) setPhase('done')
  }

  const motion = {
    waiting: '-translate-y-[101%]',
    printing: `animate-print ${stagger}`,
    done: 'translate-y-12 rotate-(--tilt)',
  }[phase]

  const shadow = {
    waiting: 'opacity-0',
    printing: `animate-print-shadow ${stagger}`,
    done: 'translate-2.5',
  }[phase]

  return (
    <div
      ref={ref}
      style={{ '--index': index, '--tilt': `${tilt}deg` } as CSSProperties}
      className="flex flex-1 flex-col"
    >
      <PrinterSlot phase={phase} className="-mx-2" />

      <div
        className={`flex flex-1 pb-12 ${phase === 'done' ? '' : '[clip-path:inset(0_-1.5rem_-1.5rem)]'}`}
      >
        <div onAnimationEnd={finish} className={`relative flex flex-1 ${motion}`}>
          {/* Its shadow: the same sheet, all ink, set off to one side and a little out of focus. */}
          <div aria-hidden="true" className={`absolute inset-0 -z-1 bg-ink blur-[4px] ${shadow}`} />
          {children}
        </div>
      </div>
    </div>
  )
}
