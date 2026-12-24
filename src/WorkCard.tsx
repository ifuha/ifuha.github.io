import { type AnimationEvent, type CSSProperties, useEffect, useRef, useState } from 'react'
import { Barcode } from './Barcode.tsx'
import { two } from './format.ts'
import { RingCode } from './marks.tsx'
import type { Work } from './works.ts'

type Phase = 'waiting' | 'printing' | 'done'

/** A label that is printed out of its slot when it first scrolls into view. */
export function WorkCard({ work, index }: { work: Work; index: number }) {
  const ref = useRef<HTMLLIElement>(null)
  const [phase, setPhase] = useState<Phase>(() =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 'done' : 'waiting',
  )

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
    <li ref={ref} style={{ '--index': index } as CSSProperties} className="flex flex-col">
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
          <a
            href={work.url}
            className="group flex flex-1 flex-col border-2 bg-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <div className="flex items-center justify-between border-b-2 px-4 py-2 font-dot text-base font-extrabold">
              <span>No.{two(index + 1)}</span>
              <span aria-hidden="true" className="size-3 rounded-full border-2 bg-paper" />
              <span>{work.created}</span>
            </div>

            <div className="grid place-items-center border-b-2 py-6">
              <RingCode
                value={work.name}
                className="size-32 motion-safe:group-hover:animate-turn-fast xl:size-40"
              />
            </div>

            <div className="flex-1 px-4 py-5">
              <h2 className="font-display text-4xl leading-none xl:text-5xl">{work.name}</h2>
              <p className="mt-3 text-sm">{work.description}</p>
            </div>

            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t px-4 py-3 font-mono text-xs">
              <dt>STACK</dt>
              <dd>{work.stack}</dd>
              <dt>LINK</dt>
              <dd className="truncate">{new URL(work.url).host}</dd>
            </dl>

            <div className="flex items-stretch border-t-2 border-dashed group-hover:bg-ink group-hover:text-card">
              <div className="min-w-0 flex-1 bg-card px-4 py-3 text-ink">
                <Barcode value={work.name} className="h-9 w-full" />
              </div>
              <span
                aria-hidden="true"
                className="grid w-14 place-items-center border-l-2 border-dashed text-2xl"
              >
                ↗
              </span>
            </div>
          </a>
        </div>
      </div>
    </li>
  )
}
