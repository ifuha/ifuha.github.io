import { landscape } from './art.ts'

const { lines, color, row, fontSize, width, height } = landscape

/** ASCII landscape that covers its box: drawn in the photo's colors. */
export function Landscape({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      // Its own layer, so the animations above never repaint these thousands of glyphs.
      className={`will-change-transform ${className}`}
      fontSize={fontSize}
    >
      <defs>
        <pattern id="landscape-color" patternUnits="userSpaceOnUse" width={width} height={height}>
          <image href={color} width={width} height={height} preserveAspectRatio="none" />
        </pattern>
      </defs>
      <g fill="url(#landscape-color)">
        {lines.map((line, i) => (
          <text key={i} y={(i + 0.8) * row} textLength={width} className="whitespace-pre">
            {line}
          </text>
        ))}
      </g>
    </svg>
  )
}
