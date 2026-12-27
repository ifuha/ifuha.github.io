export const RADIUS = 48
/** How far the north pole leans towards the viewer. */
const LEAN = (24 * Math.PI) / 180
const DEGREES = Math.PI / 180
/** The one marker in the signal colour. */
export const BEACON = [[36, 0]]
export const MARKERS = [
  [-14, 70],
  [52, 130],
  [8, 200],
  [-34, 250],
  [24, 300],
]

/** Where a point of the globe falls as seen from the front, and whether it is on the near side. */
export function locate(latitude: number, longitude: number) {
  const [lat, lon] = [latitude * DEGREES, longitude * DEGREES]
  const depth = Math.cos(lat) * Math.cos(lon)
  return {
    x: RADIUS * Math.cos(lat) * Math.sin(lon),
    y: RADIUS * (depth * Math.sin(LEAN) - Math.sin(lat) * Math.cos(LEAN)),
    near: Math.sin(lat) * Math.sin(LEAN) + depth * Math.cos(LEAN) >= 0,
  }
}

/** The point as path coordinates, or nothing if it is round the back. */
function project(latitude: number, longitude: number) {
  const { x, y, near } = locate(latitude, longitude)
  if (near) return `${x.toFixed(1)} ${y.toFixed(1)}`
}

/** Joins the visible points, starting afresh wherever the line comes back round. */
function trace(points: (string | undefined)[]) {
  return points.map((point, i) => point && `${points[i - 1] ? 'L' : 'M'}${point}`).join('')
}

export const steps = (from: number, to: number, by: number) =>
  Array.from({ length: (to - from) / by + 1 }, (_, i) => from + i * by)

const parallel = (lat: number) => trace(steps(-180, 180, 6).map((lon) => project(lat, lon)))
export const EQUATOR = parallel(0)
export const PARALLELS = [-60, -40, -20, 20, 40, 60].map(parallel).join('')

export const meridians = (turn: number) =>
  steps(0, 330, 30)
    .map((lon) => trace(steps(-90, 90, 6).map((lat) => project(lat, lon + turn))))
    .join('')

/** Zero-length lines, which round caps turn into dots. */
export const dots = (places: number[][], turn: number) =>
  places
    .map(([lat, lon]) => project(lat, lon + turn))
    .map((point) => point && `M${point}h0`)
    .join('')
