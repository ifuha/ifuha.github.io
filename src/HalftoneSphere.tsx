const ACROSS = 21
// Short of the viewBox, so the big dots at the rim are not clipped.
const RADIUS = 47
const CELL = (RADIUS * 2) / ACROSS
/** Positions of the light in one swing, there and back. */
const FRAMES = 16

/** Unit vectors towards the light: from the upper left, round to the upper right and back. */
const LIGHTS = Array.from({ length: FRAMES + 1 }, (_, i) => {
  const swung = (1 - Math.cos((i / FRAMES) * Math.PI * 2)) / 2
  const [x, y, z] = [-0.6 + 1.2 * swung, -0.6, 0.55]
  const length = Math.hypot(x, y, z)
  return [x / length, y / length, z / length]
})

const DOTS = Array.from({ length: ACROSS * ACROSS }, (_, i) => {
  const cx = ((i % ACROSS) + 0.5) * CELL - RADIUS
  const cy = (Math.floor(i / ACROSS) + 0.5) * CELL - RADIUS
  const [x, y] = [cx / RADIUS, cy / RADIUS]
  if (x * x + y * y > 1) return
  const z = Math.sqrt(1 - x * x - y * y)
  // Area, not radius, follows the shade.
  const radii = LIGHTS.map(([lx, ly, lz]) => {
    const shade = 1 - Math.max(0, x * lx + y * ly + z * lz)
    return (CELL * 0.62 * Math.sqrt(0.02 + 0.98 * shade)).toFixed(2)
  })
  return { cx: cx.toFixed(2), cy: cy.toFixed(2), r: radii[0], values: radii.join(';') }
}).filter((dot) => dot !== undefined)

/** Ball shaded by dot size alone. */
export function HalftoneSphere({ className, live = false }: { className?: string; live?: boolean }) {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true" className={className} fill="currentColor">
      {DOTS.map(({ cx, cy, r, values }, i) => (
        <circle key={i} cx={cx} cy={cy} r={r}>
          {live && <animate attributeName="r" values={values} dur="12s" repeatCount="indefinite" />}
        </circle>
      ))}
    </svg>
  )
}
