import { useEffect, useState } from 'react'
import { Barcode } from './Barcode.tsx'
import { GlobeReel } from './GlobeReel.tsx'
import { HalftoneSphere } from './HalftoneSphere.tsx'
import { Contour, Cross, Levels, RingCode } from './marks.tsx'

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
      <GlobeReel className="absolute top-[6%] left-[5%] size-28 text-ink sm:size-48" />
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

      <HalftoneSphere className="absolute top-[42%] left-[4%] size-36 text-ink max-lg:hidden" />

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
        <span className="absolute inset-x-0 -inset-y-2 animate-sweep">
          <span className="absolute inset-y-0 left-0 w-px bg-signal" />
        </span>
      </div>

      <div className="absolute top-0 right-0 -left-10 ticks-x h-3 animate-slide-x" />
      <div className="absolute right-0 bottom-0 -left-10 ticks-x h-3 animate-slide-x [animation-direction:reverse]" />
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

/** One place of the counter: 0 to 9 in a column, moved past a window one digit high. */
function Digit({ className }: { className: string }) {
  return (
    <span className="inline-block h-[1em] overflow-hidden align-top">
      <span className={`block ${className}`}>
        {Array.from({ length: 10 }, (_, digit) => (
          <span key={digit} className="block h-[1em]">
            {digit}
          </span>
        ))}
      </span>
    </span>
  )
}

/** Covers the page until its fonts and icon are ready, then opens from the middle. */
export function Loader({ onOpen }: { onOpen: () => void }) {
  const [ready, setReady] = useState(false)
  const [counted, setCounted] = useState(false)
  const [closed, setClosed] = useState(true)
  const open = ready && counted

  // The motion is all CSS, as scripts have the page to build meanwhile. This only says when to stop.
  useEffect(() => {
    let left = false
    void Promise.allSettled(assets()).then(() => {
      if (!left) setReady(true)
    })
    const timer = setTimeout(() => {
      setReady(true)
      setCounted(true)
    }, MAX_MS)
    return () => {
      left = true
      clearTimeout(timer)
    }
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
            <span className="bg-paper px-3">
              {open ? (
                100
              ) : (
                <>
                  <Digit className="animate-tens motion-reduce:[animation-duration:1ms]" />
                  <Digit className="animate-units motion-reduce:[animation-duration:1ms]" />
                </>
              )}
              %
            </span>
          </p>
          <div className="relative h-6 border bg-paper sm:h-8">
            <div className="hatch absolute inset-0" />
            <div
              onAnimationEnd={() => setCounted(true)}
              className={`absolute inset-0 origin-left bg-ink ${open ? '' : 'animate-fill motion-reduce:[animation-duration:1ms]'}`}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
