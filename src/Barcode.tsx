// Code 39: 9 elements per character, bars and spaces alternating, w = wide.
const CODE39: Record<string, string> = {
  '0': 'nnnwwnwnn',
  '1': 'wnnwnnnnw',
  '2': 'nnwwnnnnw',
  '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn',
  '6': 'nnwwwnnnn',
  '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn',
  '9': 'nnwwnnwnn',
  A: 'wnnnnwnnw',
  B: 'nnwnnwnnw',
  C: 'wnwnnwnnn',
  D: 'nnnnwwnnw',
  E: 'wnnnwwnnn',
  F: 'nnwnwwnnn',
  G: 'nnnnnwwnw',
  H: 'wnnnnwwnn',
  I: 'nnwnnwwnn',
  J: 'nnnnwwwnn',
  K: 'wnnnnnnww',
  L: 'nnwnnnnww',
  M: 'wnwnnnnwn',
  N: 'nnnnwnnww',
  O: 'wnnnwnnwn',
  P: 'nnwnwnnwn',
  Q: 'nnnnnnwww',
  R: 'wnnnnnwwn',
  S: 'nnwnnnwwn',
  T: 'nnnnwnwwn',
  U: 'wwnnnnnnw',
  V: 'nwwnnnnnw',
  W: 'wwwnnnnnn',
  X: 'nwnnwnnnw',
  Y: 'wwnnwnnnn',
  Z: 'nwwnwnnnn',
  '*': 'nwnnwnwnn',
}

/** Scannable Code 39 barcode. The value may hold letters (read as capitals) and digits. */
export function Barcode({ value, className }: { value: string; className?: string }) {
  let x = 0
  let path = ''
  for (const char of `*${value.toUpperCase()}*`) {
    for (const [i, element] of [...CODE39[char]].entries()) {
      const width = element === 'w' ? 3 : 1
      if (i % 2 === 0) path += `M${x} 0h${width}v1h-${width}z`
      x += width
    }
    x += 1
  }

  return (
    <svg
      viewBox={`0 0 ${x - 1} 1`}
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
