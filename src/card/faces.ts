import { code39, ringCode } from '../codes.ts'
import { landscape } from '../landscape/art.ts'
import { profile } from '../profile.ts'

const INK = '#000000'
const CARD = '#fafaf8'
const DIM = '#666666'
const DISPLAY = 'Girassol, serif'
const DOT = '"Doto Variable", monospace'
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace'

export const FACE = { width: 1080, height: 1554 }

function face() {
  const canvas = document.createElement('canvas')
  canvas.width = FACE.width
  canvas.height = FACE.height
  return canvas.getContext('2d')!
}

function text(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  font: string,
  color = INK,
  align: CanvasTextAlign = 'left',
) {
  ctx.font = font
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.fillText(value, x, y)
}

function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, width = 6) {
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

function ring(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, radius: number) {
  const { path, width } = ringCode(value)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(radius / 47, radius / 47)
  ctx.lineWidth = width
  ctx.stroke(new Path2D(path))
  ctx.lineWidth = 1.5
  ctx.stroke(new Path2D('M20 0A20 20 0 1 1-20 0A20 20 0 1 1 20 0'))
  ctx.restore()
}

export function drawFront(icon: CanvasImageSource) {
  const ctx = face()
  const { width: W, height: H } = FACE
  ctx.fillStyle = CARD
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = INK

  ctx.fillStyle = INK
  ctx.fillRect(0, 0, W, 190)
  text(ctx, 'ID CARD', 60, 158, `800 50px ${DOT}`, CARD)
  text(ctx, 'ifuha.github.io', W - 60, 158, `800 50px ${DOT}`, CARD, 'right')

  ctx.imageSmoothingQuality = 'high'
  ctx.save()
  ctx.beginPath()
  ctx.arc(260, 440, 200, 0, Math.PI * 2)
  ctx.clip()
  ctx.drawImage(icon, 60, 240, 400, 400)
  ctx.restore()
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.arc(260, 440, 200, 0, Math.PI * 2)
  ctx.stroke()

  text(ctx, 'GITHUB', 520, 280, `38px ${MONO}`, DIM)
  text(ctx, `@${profile.name}`, 520, 335, `46px ${MONO}`)
  text(ctx, 'SINCE', 520, 430, `38px ${MONO}`, DIM)
  text(ctx, profile.since, 520, 485, `46px ${MONO}`)
  ring(ctx, profile.name, 915, 535, 105)

  line(ctx, 0, 690, W, 690)
  text(ctx, profile.greeting, 60, 758, `800 66px ${DOT}`)
  text(ctx, profile.name.toUpperCase(), 48, 1046, `330px ${DISPLAY}`)
  text(ctx, profile.role, 60, 1130, `800 66px ${DOT}`)

  line(ctx, 0, 1170, W, 1170)
  profile.stack.forEach((name, i) => {
    text(ctx, name, i % 2 ? W / 2 + 40 : 60, 1240 + Math.floor(i / 2) * 95, `70px ${DISPLAY}`)
  })
  line(ctx, 0, 1265, W, 1265, 3)
  line(ctx, W / 2, 1170, W / 2, 1360, 3)

  ctx.setLineDash([18, 12])
  line(ctx, 0, 1360, W, 1360)
  line(ctx, 800, 1360, 800, H)
  ctx.setLineDash([])
  const bars = code39(profile.name)
  ctx.save()
  ctx.translate(60, 1400)
  ctx.scale(680 / bars.width, 110)
  ctx.fillStyle = INK
  ctx.fill(new Path2D(bars.path))
  ctx.restore()

  ctx.save()
  ctx.beginPath()
  ctx.rect(803, 1363, W - 803, H - 1363)
  ctx.clip()
  for (let x = 803; x < W + 200; x += 16) line(ctx, x, 1363, x - 200, H + 9, 3)
  ctx.restore()

  ctx.lineWidth = 14
  ctx.strokeRect(0, 0, W, H)
  return ctx.canvas
}

/** The home page's ASCII landscape on a clear ground, close enough to the hilltop to read its glyphs. */
function drawLandscape(color: CanvasImageSource) {
  const ctx = face()
  const { lines, row, fontSize, width, height } = landscape
  const scale = 1.5 * Math.max(FACE.width / width, FACE.height / height)
  ctx.translate(FACE.width / 2, FACE.height / 2)
  ctx.scale(scale, scale)
  ctx.translate(-width * 0.24, -height * 0.46)
  ctx.font = `800 ${fontSize}px ${MONO}`
  const stretch = width / ctx.measureText(lines[0]).width
  ctx.save()
  ctx.scale(stretch, 1)
  lines.forEach((value, i) => ctx.fillText(value, 0, (i + 0.8) * row))
  ctx.restore()
  ctx.globalCompositeOperation = 'source-in'
  ctx.drawImage(color, 0, 0, width, height)
  return ctx.canvas
}

export function drawBack(landscapeColor: CanvasImageSource) {
  const ctx = face()
  const { width: W, height: H } = FACE
  ctx.fillStyle = CARD
  ctx.fillRect(0, 0, W, H)
  ctx.drawImage(drawLandscape(landscapeColor), 0, 0)
  ctx.strokeStyle = INK
  ring(ctx, `${profile.name}${__COMMIT__}`, W / 2, 690, 400)
  text(ctx, profile.name.toUpperCase(), W / 2, 1330, `200px ${DISPLAY}`, INK, 'center')
  ctx.fillStyle = CARD
  ctx.fillRect(W / 2 - 270, 1380, 540, 72)
  text(ctx, `REV ${__REVISION__} / ${__COMMIT__}`, W / 2, 1432, `46px ${MONO}`, INK, 'center')
  ctx.lineWidth = 14
  ctx.strokeRect(0, 0, W, H)
  return ctx.canvas
}

/** One repeat of the strap's print, three widths long. */
export function drawStrap() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 768
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = INK
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.rotate(-Math.PI / 2)
  ctx.textBaseline = 'middle'
  text(ctx, 'IFUHA.GITHUB.IO', 0, 4, `900 62px ${DOT}`, CARD, 'center')
  return canvas
}
