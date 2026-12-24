import {
  type AnimationEvent,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import { reducedMotion } from './motion.ts'

type Phase = 'waiting' | 'printing' | 'done'

/** Prints its children out of a slot when it first scrolls into view. Later indexes start later. */
export function Printed({ index = 0, children }: { index?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>(() => (reducedMotion() ? 'done' : 'waiting'))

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
      <div
        aria-hidden="true"
        className="relative z-1 -mx-2 flex h-4 items-center justify-end overflow-hidden bg-ink px-2"
      >
        {phase === 'printing' && (
          <span className="absolute inset-y-1 w-8 -translate-x-1/2 animate-sweep bg-paper [animation-duration:350ms]" />
        )}
        <span
          className={`relative size-1.5 rounded-full ${phase === 'done' ? 'bg-paper' : 'animate-blink bg-signal'}`}
        />
      </div>

      <div className="flex flex-1 pb-5 [clip-path:inset(0_-1rem_-1rem)]">
        <div onAnimationEnd={finish} className={`flex flex-1 ${motion}`}>
          {children}
        </div>
      </div>
    </div>
  )
}
