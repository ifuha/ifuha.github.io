import art from './bliss.txt?raw'

const lines = art.split('\n')
const COLUMN = 6
const ROW = 10.8
const width = lines[0].length * COLUMN

/** ASCII landscape that covers its box, whatever the monospace font. */
export function Landscape({ className }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${width} ${lines.length * ROW}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={className}
      fill="currentColor"
      fontSize="10"
    >
      {lines.map((line, i) => (
        <text key={i} y={(i + 0.8) * ROW} textLength={width} className="whitespace-pre">
          {line}
        </text>
      ))}
    </svg>
  )
}
