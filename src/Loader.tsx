import { useEffect, useState } from 'react'
import { Barcode } from './Barcode.tsx'
import { HalftoneSphere } from './HalftoneSphere.tsx'
import { reducedMotion } from './motion.ts'
import { Contour, Cross, Globe, Levels, RingCode } from './marks.tsx'

const MIN_MS = 2000
const MAX_MS = 5000
const OPEN_MS = 600

function assets(): Promise<unknown>[] {
  const icon = new Image()
  icon.src = '/icon.png'
  return [
    document.fonts.load('1em Girassol'),
    document.fonts.load('800 1em "Doto Variable"'),
    icon.decode(),
  ]
}

function Background() {
  return (
    <div className="absolute inset-0 text-dim">
      <Globe spin={3} className="absolute top-[6%] left-[5%] size-28 text-ink sm:size-48" />
      <RingCode
        value={__COMMIT__}
        className="absolute top-[8%] right-[8%] size-20 animate-turn-fast text-ink sm:size-32"
      />
      <Contour
        motion="draw"
        value={__COMMIT__}
        className="absolute right-[4%] bottom-[7%] size-32 text-ink sm:size-56"
      />
      <Levels live className="absolute bottom-[9%] left-[6%] h-16 w-28 text-ink sm:h-24 sm:w-44" />

      <HalftoneSphere live className="absolute top-[42%] left-[4%] size-36 text-ink max-lg:hidden" />

      <div className="absolute top-[14%] left-1/2 size-24 -translate-x-1/2 max-sm:hidden">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="absolute inset-0 animate-pulse-out rounded-full border border-ink"
            style={{ animationDelay: `${i * -0.53}s` }}
          />
        ))}
        <Cross className="top-[calc(50%-7.5px)] left-[calc(50%-7.5px)] text-signal" />
      </div>

      <div className="absolute bottom-[12%] left-1/2 w-56 -translate-x-1/2 max-md:hidden">
        <Barcode value={__COMMIT__} className="h-10 w-full" />
        <span className="absolute -inset-y-2 w-px animate-sweep bg-signal" />
      </div>

      <div className="absolute inset-x-0 top-0 ticks-x h-3 animate-slide-x" />
      <div className="absolute inset-x-0 bottom-0 ticks-x h-3 animate-slide-x [animation-direction:reverse]" />
      <div className="absolute top-[30%] right-[3%] hatch h-24 w-6 max-sm:hidden" />

      <Cross className="top-[32%] left-[24%] animate-blink" />
      <Cross className="top-[24%] right-[28%] animate-blink [animation-delay:-0.3s]" />
      <Cross className="bottom-[28%] left-[36%] animate-blink [animation-delay:-0.5s]" />
      <Cross className="right-[26%] bottom-[24%] animate-blink [animation-delay:-0.2s]" />

      <span className="absolute top-6 left-4">IFUHA.GITHUB.IO</span>
      <span className="absolute top-6 right-4">REV {__REVISION__}</span>
      <span className="absolute bottom-6 left-4">{__UPDATED__}</span>
      <span className="absolute right-4 bottom-6">{__COMMIT__}</span>
    </div>
  )
}

/** Covers the page until its fonts and icon are ready, then opens from the middle. */
export function Loader({ onOpen }: { onOpen: () => void }) {
  const [progress, setProgress] = useState(0)
  const [closed, setClosed] = useState(true)
  const open = progress === 1

  useEffect(() => {
    const minimum = reducedMotion() ? 1 : MIN_MS
    const pending = assets()
    const start = performance.now()
    let settled = 0
    let frame = 0
    const count = () => {
      settled += 1
    }
    for (const asset of pending) asset.then(count, count)

    const tick = () => {
      const elapsed = performance.now() - start
      const ready = elapsed > MAX_MS ? 1 : settled / pending.length
      const next = Math.min(1, elapsed / minimum, ready)
      setProgress(next)
      if (next < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (!open) return
    onOpen()
    const timer = setTimeout(() => setClosed(false), OPEN_MS)
    return () => clearTimeout(timer)
  }, [open, onOpen])

  if (!closed) return null

  const half = 'absolute inset-x-0 h-1/2 bg-paper transition-transform duration-500 ease-in-out motion-reduce:transition-none'

  return (
    <div role="status" aria-label="読み込み中" className="fixed inset-0 z-10 overflow-hidden">
      <div className={`${half} top-0 ${open ? '-translate-y-full' : ''}`} />
      <div className={`${half} bottom-0 ${open ? 'translate-y-full' : ''}`} />
      <div
        aria-hidden="true"
        className={`absolute inset-0 font-mono text-micro transition-opacity duration-150 ${open ? 'opacity-0' : ''}`}
      >
        <Background />
        <div className="absolute top-1/2 left-1/2 w-[86%] -translate-1/2 sm:w-[62%]">
          <p className="mb-3 text-center font-display text-5xl leading-none tabular-nums sm:text-6xl">
            <span className="bg-paper px-3">{Math.round(progress * 100)}%</span>
          </p>
          <div className="relative h-6 border bg-paper sm:h-8">
            <div className="hatch absolute inset-0" />
            <div
              className="absolute inset-0 origin-left bg-ink"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
