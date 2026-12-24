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

/** Bars of a scannable Code 39 barcode as an SVG path, 1 unit high. Letters are read as capitals. */
export function code39(value: string) {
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
  return { path, width: x - 1 }
}

/** Ticks for the ASCII bits of a value, clockwise from the top of a circle with radius 47. */
export function ringCode(value: string) {
  const bits = [...value].flatMap((c) => [...c.charCodeAt(0).toString(2).padStart(8, '0')])
  const path = bits
    .map((bit, i) => {
      const angle = (i / bits.length) * Math.PI * 2 - Math.PI / 2
      const [x, y] = [Math.cos(angle), Math.sin(angle)]
      const inner = bit === '1' ? 28 : 42
      return `M${(x * inner).toFixed(2)} ${(y * inner).toFixed(2)}L${(x * 47).toFixed(2)} ${(y * 47).toFixed(2)}`
    })
    .join('')
  return { path, width: Math.min(4, 130 / bits.length) }
}
