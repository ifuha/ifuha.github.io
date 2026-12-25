import art from './art.txt?raw'
import color from './color.webp'

const COLUMN = 6
const ROW = 10.8

const lines = art.split('\n')

/** The ASCII landscape: glyphs in a width by height box, tinted by the picture at `color`. */
export const landscape = {
  lines,
  color,
  row: ROW,
  fontSize: 10,
  width: lines[0].length * COLUMN,
  height: lines.length * ROW,
}
