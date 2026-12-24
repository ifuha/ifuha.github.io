import { useEffect, useState } from 'react'
import { Barcode } from './Barcode.tsx'
import { RingCode } from './marks.tsx'

const MIN_MS = 1400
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

/** Covers the page until its fonts and icon are ready, then opens from the middle. */
export function Loader({ onOpen }: { onOpen: () => void }) {
  const [progress, setProgress] = useState(0)
  const [closed, setClosed] = useState(true)
  const open = progress === 1

  useEffect(() => {
    const minimum = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : MIN_MS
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
      <div className={`${half} top-0 border-b-2 ${open ? '-translate-y-full' : ''}`} />
      <div className={`${half} bottom-0 ${open ? 'translate-y-full' : ''}`} />
      <div
        aria-hidden="true"
        className={`absolute inset-0 grid place-items-center font-mono text-micro transition-opacity duration-150 ${open ? 'opacity-0' : ''}`}
      >
        <div className="w-64 border-2 bg-paper">
          <div className="flex justify-between border-b-2 px-3 py-1.5">
            <span>IFUHA.GITHUB.IO</span>
            <span>REV {__REVISION__}</span>
          </div>
          <div className="flex items-center justify-between px-3 py-4">
            <div style={{ rotate: `${progress * 180}deg` }}>
              <RingCode value={__COMMIT__} className="size-20" />
            </div>
            <span className="text-5xl tracking-tighter tabular-nums">
              {String(Math.round(progress * 100)).padStart(3, '0')}
            </span>
          </div>
          <div className="border-t-2 px-3 py-3">
            <div style={{ clipPath: `inset(0 ${100 - progress * 100}% 0 0)` }}>
              <Barcode value={__COMMIT__} className="h-8 w-full" />
            </div>
          </div>
          <div className="flex items-center gap-2 border-t-2 px-3 py-1.5">
            <span className="size-1.5 rounded-full bg-signal" />
            LOADING
          </div>
        </div>
      </div>
    </div>
  )
}
