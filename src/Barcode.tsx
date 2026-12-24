import { code39 } from './codes.ts'

/** Scannable Code 39 barcode. The value may hold letters (read as capitals) and digits. */
export function Barcode({ value, className }: { value: string; className?: string }) {
  const { path, width } = code39(value)
  return (
    <svg
      viewBox={`0 0 ${width} 1`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      role="img"
      aria-label={`バーコード: ${value}`}
      className={className}
    >
      <path d={path} fill="currentColor" />
    </svg>
  )
}
