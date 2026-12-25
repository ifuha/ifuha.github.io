import { useLayoutEffect, useRef } from 'react'
import { ringCode } from './codes.ts'

type MarkProps = { className?: string }

export function Cross({ className = '' }: MarkProps) {
  return (
    <svg
      viewBox="0 0 15 15"
      aria-hidden="true"
      className={`pointer-events-none absolute size-[15px] ${className}`}
    >
      <path d="M7.5 0v15M0 7.5h15" stroke="currentColor" />
    </svg>
  )
}

const RADIUS = 48
/** How far the north pole leans towards the viewer. */
const LEAN = (24 * Math.PI) / 180
const DEGREES = Math.PI / 180
/** The one marker in the signal colour. */
const BEACON = [[36, 0]]
const MARKERS = [
  [-14, 70],
  [52, 130],
  [8, 200],
  [-34, 250],
  [24, 300],
]

/** A point on the globe as seen from the front, or nothing if it is round the back. */
function project(latitude: number, longitude: number) {
  const [lat, lon] = [latitude * DEGREES, longitude * DEGREES]
  const depth = Math.cos(lat) * Math.cos(lon)
  if (Math.sin(lat) * Math.sin(LEAN) + depth * Math.cos(LEAN) < 0) return
  const x = RADIUS * Math.cos(lat) * Math.sin(lon)
  const y = RADIUS * (depth * Math.sin(LEAN) - Math.sin(lat) * Math.cos(LEAN))
  return `${x.toFixed(1)} ${y.toFixed(1)}`
}

/** Joins the visible points, starting afresh wherever the line comes back round. */
function trace(points: (string | undefined)[]) {
  return points.map((point, i) => point && `${points[i - 1] ? 'L' : 'M'}${point}`).join('')
}

const steps = (from: number, to: number, by: number) =>
  Array.from({ length: (to - from) / by + 1 }, (_, i) => from + i * by)

const parallel = (lat: number) => trace(steps(-180, 180, 6).map((lon) => project(lat, lon)))
const EQUATOR = parallel(0)
const PARALLELS = [-60, -40, -20, 20, 40, 60].map(parallel).join('')

const meridians = (turn: number) =>
  steps(0, 330, 30)
    .map((lon) => trace(steps(-90, 90, 6).map((lat) => project(lat, lon + turn))))
    .join('')

/** Zero-length lines, which round caps turn into dots. */
const dots = (places: number[][], turn: number) =>
  places
    .map(([lat, lon]) => project(lat, lon + turn))
    .map((point) => point && `M${point}h0`)
    .join('')

/** `spin` is the number of seconds half a turn takes. */
export function Globe({ className, spin }: MarkProps & { spin?: number }) {
  const lines = useRef<SVGPathElement>(null)
  const markers = useRef<SVGPathElement>(null)
  const beacon = useRef<SVGPathElement>(null)

  // A layout effect, so that it stops before the paths are taken away.
  useLayoutEffect(() => {
    if (spin === undefined) return
    let frame = requestAnimationFrame(function turn(now) {
      const angle = ((now / 1000 / spin) * 180) % 360
      lines.current!.setAttribute('d', meridians(angle))
      markers.current!.setAttribute('d', dots(MARKERS, angle))
      beacon.current!.setAttribute('d', dots(BEACON, angle))
      frame = requestAnimationFrame(turn)
    })
    return () => cancelAnimationFrame(frame)
  }, [spin])

  return (
    <svg
      viewBox="-60 -60 120 120"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.6"
    >
      <path d="M0-60V60M-60 0H60" strokeDasharray="2 2" />
      <g transform="rotate(-18)">
        <circle r={RADIUS} strokeWidth="1.2" />
        <path d={PARALLELS} />
        <path ref={lines} d={meridians(0)} />
        <path d={EQUATOR} strokeWidth="1.2" className="stroke-signal" />
        <g strokeWidth="5" strokeLinecap="round">
          <path ref={markers} d={dots(MARKERS, 0)} />
          <path ref={beacon} d={dots(BEACON, 0)} className="stroke-signal" />
        </g>
      </g>
    </svg>
  )
}

/** Contour map whose terrain is derived from a hexadecimal value. */
export function Contour({
  value,
  className,
  motion,
}: MarkProps & { value: string; motion?: 'draw' | 'sway' }) {
  const digits = [...value].map((c) => parseInt(c, 16) / 15)
  const paths = Array.from({ length: 9 }, (_, ring) => {
    const scale = (ring + 1) * 4.6
    const points = Array.from({ length: 72 }, (_, i) => {
      const angle = (i / 72) * Math.PI * 2
      const wobble = digits.reduce(
        (sum, d, k) => sum + (Math.sin(angle * (k + 1) + d * Math.PI * 2 + ring * 0.12) * d) / (k + 5),
        0,
      )
      const r = scale * (1 + wobble * 0.7)
      return `${(Math.cos(angle) * r).toFixed(1)} ${(Math.sin(angle) * r).toFixed(1)}`
    })
    return `M${points.join('L')}z`
  })
  return (
    <svg
      viewBox="-60 -60 120 120"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.8"
    >
      {paths.map((d, ring) => (
        <path
          key={ring}
          d={d}
          pathLength={motion === 'draw' ? 1 : undefined}
          strokeDasharray={motion === 'draw' ? 1 : undefined}
          className={motion && { draw: 'animate-draw', sway: 'motion-safe:animate-sway' }[motion]}
          style={motion && { animationDelay: `${ring * -0.2}s` }}
        />
      ))}
      <path d="M0-60V60M-60 0H60" strokeWidth="0.4" />
    </svg>
  )
}

/** Ring of ticks: the ASCII bits of a value, clockwise from the top. `tick` fixes their width in screen pixels. */
export function RingCode({ value, className, tick }: MarkProps & { value: string; tick?: number }) {
  const { path, width } = ringCode(value)
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true" className={className} fill="none" stroke="currentColor">
      <path
        d={path}
        strokeWidth={tick ?? width}
        vectorEffect={tick ? 'non-scaling-stroke' : undefined}
      />
      <circle r="20" strokeWidth="1.5" />
      <circle r="3" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function Dimension({ label, className = '' }: MarkProps & { label: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center gap-1.5 font-mono text-micro text-dim ${className}`}
    >
      <span className="h-2 border-l" />
      <span className="flex-1 border-t" />
      <span className="bg-paper px-1">{label}</span>
      <span className="flex-1 border-t" />
      <span className="h-2 border-l" />
    </div>
  )
}

export function Levels({ className = '', live = false }: MarkProps & { live?: boolean }) {
  return (
    <div aria-hidden="true" className={`flex items-end gap-1 ${className}`}>
      {[60, 90, 35, 75, 50, 100, 25, 65, 85, 40].map((height, i) => (
        <span
          key={i}
          className={`flex-1 origin-bottom bg-current ${live ? 'animate-level' : ''}`}
          style={{ height: `${height}%`, animationDelay: `${i * -0.17}s` }}
        />
      ))}
    </div>
  )
}
