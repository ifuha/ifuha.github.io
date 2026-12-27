import { BEACON, EQUATOR, locate, MARKERS, meridians, PARALLELS, RADIUS, steps } from './globe.ts'

/** The meridians look the same again after this many degrees. */
const REPEAT = 30
const FRAMES = 15
/** Seconds for a whole turn. */
const TURN = 6

const LINES = Array.from({ length: FRAMES }, (_, i) => meridians((i * REPEAT) / FRAMES))

/** In percent of the 120-unit viewBox, which the marker's box fills. */
function pose(latitude: number, longitude: number) {
  const { x, y, near } = locate(latitude, longitude)
  return `transform:translate(${(x / 1.2).toFixed(2)}%,${(y / 1.2).toFixed(2)}%);opacity:${near ? 1 : 0}`
}

const PLACES = [...BEACON, ...MARKERS]
const KEYFRAMES = PLACES.map(
  ([lat, lon], i) =>
    `@keyframes globe-marker-${i}{${steps(0, 100, 2)
      .map((at) => `${at}%{${pose(lat, lon + at * 3.6)}}`)
      .join('')}}`,
).join('')

/**
 * The turning Globe with every frame drawn beforehand, so that CSS alone can play it and it keeps
 * turning while scripts are busy.
 */
export function GlobeReel({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={className}>
      <style>{KEYFRAMES}</style>
      <svg
        viewBox="-60 -60 120 120"
        className="absolute inset-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.6"
      >
        <path d="M0-60V60M-60 0H60" strokeDasharray="2 2" />
        <g transform="rotate(-18)">
          <circle r={RADIUS} strokeWidth="1.2" />
          <path d={PARALLELS} />
          <path d={EQUATOR} strokeWidth="1.2" className="stroke-signal" />
        </g>
      </svg>
      <div className="absolute inset-0 -rotate-18">
        {LINES.map((d, i) => (
          <svg
            key={i}
            viewBox="-60 -60 120 120"
            className={`absolute inset-0 motion-safe:animate-reel ${i === 0 ? '' : 'opacity-0'}`}
            style={{
              animationDuration: `${(TURN * REPEAT) / 360}s`,
              animationDelay: `${((i / FRAMES - 1) * TURN * REPEAT) / 360}s`,
            }}
            fill="none"
            stroke="currentColor"
            strokeWidth="0.6"
          >
            <path d={d} />
          </svg>
        ))}
        {PLACES.map((_, i) => (
          <div
            key={i}
            className="absolute inset-0 grid place-items-center motion-reduce:hidden"
            style={{ animation: `globe-marker-${i} ${TURN}s linear infinite` }}
          >
            <span className={`size-[4.2%] rounded-full ${i < BEACON.length ? 'bg-signal' : 'bg-ink'}`} />
          </div>
        ))}
      </div>
    </div>
  )
}
