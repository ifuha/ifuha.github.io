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

/** Prints its children out of a slot when it first scrolls into view. Later indexes start later. */
export function Printed({ index = 0, children }: { index?: number; children: ReactNode }) {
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
    printing: 'animate-print lg:[animation-delay:calc(var(--index)*500ms)]',
    done: 'translate-y-5',
  }[phase]

  return (
    <div
      ref={ref}
      style={{ '--index': index } as CSSProperties}
      className="flex flex-1 flex-col"
    >
      <PrinterSlot phase={phase} className="-mx-2" />

      <div className="flex flex-1 pb-5 [clip-path:inset(0_-1rem_-1rem)]">
        <div onAnimationEnd={finish} className={`flex flex-1 ${motion}`}>
          {children}
        </div>
      </div>
    </div>
  )
}
