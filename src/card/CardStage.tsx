import { type ReactNode, useEffect, useRef, useState } from 'react'
import { reducedMotion } from '../motion.ts'
import { type PrintPhase, PrinterSlot } from '../PrinterSlot.tsx'

/**
 * The 3D card on its strap. `children` is the same card for screen readers;
 * `fallback` is shown instead when WebGL is not available.
 */
export function CardStage({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  const [phase, setPhase] = useState<PrintPhase>('waiting')

  useEffect(() => {
    const canvas = ref.current!
    let left = false
    let unmount: (() => void) | undefined
    import('./scene.ts')
      .then(({ mountCard }) => mountCard(canvas, reducedMotion(), setPhase))
      .then(
        (dispose) => {
          if (left) dispose()
          else unmount = dispose
        },
        (error: unknown) => {
          console.error(error)
          if (!left) setFailed(true)
        },
      )
    return () => {
      left = true
      unmount?.()
    }
  }, [])

  if (failed) return fallback

  return (
    <div className="[container-type:size] size-full">
      {/* As wide as the card and a little more: the scene scales by the same two limits. */}
      <PrinterSlot phase={phase} className="mx-auto w-[min(88cqw,51cqh)]" />
      <canvas ref={ref} aria-hidden="true" className="absolute inset-0 size-full" />
      <div className="sr-only">{children}</div>
      <p
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 left-4 bg-paper px-1 font-mono text-micro text-dim sm:left-6"
      >
        DRAG TO PULL / CLICK TO FLIP
      </p>
    </div>
  )
}
