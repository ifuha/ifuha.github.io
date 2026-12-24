import art from './art.txt?raw'
import color from './color.webp'

const lines = art.split('\n')
const COLUMN = 6
const ROW = 10.8
const width = lines[0].length * COLUMN
const height = lines.length * ROW

/** ASCII landscape that covers its box: gray sky, grass in the photo's colors. */
export function Landscape({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      // Its own layer, so the animations above never repaint these thousands of glyphs.
      className={`will-change-transform ${className}`}
      fontSize="10"
    >
      <defs>
        <pattern id="landscape-color" patternUnits="userSpaceOnUse" width={width} height={height}>
          <image href={color} width={width} height={height} preserveAspectRatio="none" />
        </pattern>
      </defs>
      <g fill="url(#landscape-color)">
        {lines.map((line, i) => (
          <text key={i} y={(i + 0.8) * ROW} textLength={width} className="whitespace-pre">
            {line}
          </text>
        ))}
      </g>
    </svg>
  )
}
