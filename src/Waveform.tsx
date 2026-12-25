const PERIOD = 120
/** Lowest harmonic, number of choices and amplitude of each sine. */
const BANDS = [
  [1, 1, 1],
  [2, 2, 0.6],
  [4, 3, 0.3],
]

/** One and two periods beyond the frame, so that scrolling by a period never runs out of line. */
function trace(value: string) {
  const seeds = BANDS.map(() => 0)
  for (let i = 0; i < value.length; i++) seeds[i % BANDS.length] += value.charCodeAt(i)
  const waves = BANDS.map(([from, choices, amplitude], i) => [
    ((from + (seeds[i] % choices)) * Math.PI * 2) / PERIOD,
    seeds[i] * 0.7,
    amplitude,
  ])
  const heights = Array.from({ length: PERIOD }, (_, x) =>
    waves.reduce((sum, [rate, phase, amplitude]) => sum + Math.sin(rate * x + phase) * amplitude, 0),
  )
  const scale = 17 / Math.max(...heights.map(Math.abs))
  const points = Array.from(
    { length: 240 + PERIOD + 1 },
    (_, x) => `${x} ${(20 - heights[x % PERIOD] * scale).toFixed(2)}`,
  )
  return `M${points.join('L')}`
}

const AXIS = `M0 20H240${Array.from({ length: 21 }, (_, i) => `M${i * 12} ${i % 5 ? 18.5 : 16}V${i % 5 ? 21.5 : 24}`).join('')}`

/** Oscilloscope trace whose shape is derived from the characters of a value. */
export function Waveform({
  value,
  className,
  live = false,
}: {
  value: string
  className?: string
  live?: boolean
}) {
  return (
    <svg
      viewBox="0 0 240 40"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
    >
      <path d={AXIS} strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      <path d={trace(value)} strokeWidth="1.2" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        {live && (
          <animateTransform
            attributeName="transform"
            type="translate"
            from="0 0"
            to={`${-PERIOD} 0`}
            dur="4s"
            repeatCount="indefinite"
          />
        )}
      </path>
    </svg>
  )
}
