const LINES = 14
const FRAMES = 16

type Point = [number, number]

/** Where a point of the flat cloth (-1 to 1 each way) lies at a phase of the ripple. */
function warp(u: number, v: number, phase: number): Point {
  const bulge = 1 + 0.25 * Math.cos((u * Math.PI) / 2) * Math.cos((v * Math.PI) / 2)
  const x = u * bulge + 0.07 * Math.sin(Math.PI * (u * 0.6 + v * 1.1) - phase)
  const y = v * bulge + 0.07 * Math.sin(Math.PI * (u * 1.1 + v * 0.6) - phase + 1.8)
  return [60 + 48 * x, 60 + 48 * y]
}

const format = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`

/** A Catmull-Rom curve through the points, as cubic Béziers. */
function curve(points: Point[]) {
  return points.slice(1).reduce((d, end, i) => {
    const [before, start, after] = [points[i - 1] ?? points[i], points[i], points[i + 2] ?? end]
    const out: Point = [start[0] + (end[0] - before[0]) / 6, start[1] + (end[1] - before[1]) / 6]
    const back: Point = [end[0] - (after[0] - start[0]) / 6, end[1] - (after[1] - start[1]) / 6]
    return `${d}C${format(out)} ${format(back)} ${format(end)}`
  }, `M${format(points[0])}`)
}

const STOPS = Array.from({ length: LINES }, (_, i) => (i / (LINES - 1)) * 2 - 1)

// The last frame repeats the first, so the loop has no seam.
const PHASES = Array.from({ length: FRAMES + 1 }, (_, i) => ((i % FRAMES) / FRAMES) * Math.PI * 2)

const PATHS = STOPS.flatMap((at) => [
  PHASES.map((phase) => curve(STOPS.map((u) => warp(u, at, phase)))),
  PHASES.map((phase) => curve(STOPS.map((v) => warp(at, v, phase)))),
]).map((frames) => ({ d: frames[0], values: frames.join(';') }))

/** Square net that bulges and ripples like cloth. */
export function WarpGrid({ className, live = false }: { className?: string; live?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.6"
    >
      {PATHS.map(({ d, values }, i) => (
        <path key={i} d={d}>
          {live && <animate attributeName="d" values={values} dur="5s" repeatCount="indefinite" />}
        </path>
      ))}
    </svg>
  )
}
