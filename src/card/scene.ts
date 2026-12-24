import {
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Path,
  PerspectiveCamera,
  Plane,
  Raycaster,
  RepeatWrapping,
  Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import type { PrintPhase } from '../PrinterSlot.tsx'
import { drawBack, drawFront, drawStrap } from './faces.ts'
import { CARD, HangingCard } from './physics.ts'

const THICKNESS = 0.07
const VIEW_HEIGHT = 8.6
const VIEW_WIDTH = 5
const REST_Y = -0.75
const FOV = 30
const STRAP_WIDTH = 0.36
const STRAP_SAMPLES = 40
const PRINT_SECONDS = 2.4
const PRINT_LINES = 32
/** Where printing stops short, leaving the card a little way to drop. */
const PRINT_DROP = 0.35
const SLOT = { width: 0.95, height: 0.17, y: CARD.height / 2 - 0.25 }

function outline() {
  const { width: w, height: h } = CARD
  const shape = new Shape()
  const r = 0.08
  shape.moveTo(-w / 2 + r, -h / 2)
  shape.lineTo(w / 2 - r, -h / 2)
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  shape.lineTo(w / 2, h / 2 - r)
  shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
  shape.lineTo(-w / 2 + r, h / 2)
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
  shape.lineTo(-w / 2, -h / 2 + r)
  shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  const half = SLOT.width / 2 - SLOT.height / 2
  const hole = new Path()
  hole.absarc(-half, SLOT.y, SLOT.height / 2, Math.PI / 2, Math.PI * 1.5, false)
  hole.absarc(half, SLOT.y, SLOT.height / 2, -Math.PI / 2, Math.PI / 2, false)
  shape.holes.push(hole)
  return shape
}

/** The face of the card, with the picture stretched over its bounds. */
function faceGeometry(shape: Shape) {
  const geometry = new ShapeGeometry(shape)
  const { position, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / CARD.width + 0.5, position.getY(i) / CARD.height + 0.5)
  }
  return geometry
}

function strapGeometry() {
  const geometry = new BufferGeometry()
  const vertices = (STRAP_SAMPLES + 1) * 2
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(vertices * 3), 3))
  const uv = new Float32Array(vertices * 2)
  const index: number[] = []
  for (let i = 0; i <= STRAP_SAMPLES; i++) {
    uv.set([0, 1 - i / STRAP_SAMPLES, 1, 1 - i / STRAP_SAMPLES], i * 4)
    const k = i * 2
    if (i < STRAP_SAMPLES) index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3)
  }
  geometry.setAttribute('uv', new BufferAttribute(uv, 2))
  geometry.setIndex(index)
  return geometry
}

async function loadIcon() {
  const icon = new Image()
  icon.src = '/icon.png'
  await icon.decode()
  return icon
}

/**
 * Prints the card out of the top of the canvas, then hangs it there for the pointer to pull.
 * Returns the clean-up.
 */
export async function mountCard(
  canvas: HTMLCanvasElement,
  still: boolean,
  onPrint: (phase: PrintPhase) => void,
) {
  const [icon] = await Promise.all([
    loadIcon(),
    document.fonts.load('1em Girassol'),
    document.fonts.load('800 1em "Doto Variable"'),
  ])

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  const texture = (source: HTMLCanvasElement) => {
    const map = new CanvasTexture(source)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = renderer.capabilities.getMaxAnisotropy()
    return map
  }

  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100)
  const sun = new DirectionalLight(0xffffff, 1.6)
  sun.position.set(-3, 5, 9)
  scene.add(new AmbientLight(0xffffff, 1.9), sun)

  const shape = outline()
  const plate = faceGeometry(shape)
  const frontMap = texture(drawFront(icon))
  const backMap = texture(drawBack())
  const front = new Mesh(plate, new MeshLambertMaterial({ map: frontMap }))
  front.position.z = THICKNESS / 2 + 0.002
  const back = new Mesh(plate, new MeshLambertMaterial({ map: backMap }))
  back.position.z = -THICKNESS / 2 - 0.002
  back.rotation.y = Math.PI
  const core = new Mesh(
    new ExtrudeGeometry(shape, { depth: THICKNESS, bevelEnabled: false }),
    new MeshLambertMaterial({ color: 0xd8d8d2 }),
  )
  core.position.z = -THICKNESS / 2

  const metal = new MeshLambertMaterial({ color: 0x8c8c88 })
  const loop = new Mesh(new TorusGeometry(0.2, 0.04, 12, 32), metal)
  loop.scale.y = 1.6
  loop.rotation.y = Math.PI / 2.6
  loop.position.y = CARD.height / 2 + 0.04
  const crimp = new Mesh(new BoxGeometry(STRAP_WIDTH + 0.08, 0.2, 0.1), metal)

  const card = new Group()
  card.add(front, back, core, loop)
  const strapMap = texture(drawStrap())
  strapMap.wrapT = RepeatWrapping
  const strap = new Mesh(
    strapGeometry(),
    new MeshBasicMaterial({ map: strapMap, side: DoubleSide }),
  )
  strap.frustumCulled = false
  scene.add(card, crimp, strap)

  const body = new HangingCard()
  const curve = new CatmullRomCurve3(body.strap.map((p) => p.at))
  let printed = still ? PRINT_SECONDS : 0
  let phase: PrintPhase = 'waiting'
  let feed = 0
  let dirty = true

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const view = Math.max(VIEW_HEIGHT, VIEW_WIDTH / camera.aspect)
    camera.position.z = view / 2 / Math.tan((FOV * Math.PI) / 360)
    camera.updateProjectionMatrix()
    body.hang(view / 2 + 0.3, REST_Y)
    feed = view / 2 - (REST_Y - CARD.height / 2)
    if (phase !== 'done') body.place(feed)
    dirty = true
  }
  const watcher = new ResizeObserver(resize)
  watcher.observe(canvas)
  resize()

  const draw = () => {
    card.position.copy(body.center)
    card.quaternion.copy(body.rotation)
    const position = strap.geometry.attributes.position
    const at = new Vector3()
    const side = new Vector3()
    const viewer = new Vector3(0, 0, 1)
    for (let i = 0; i <= STRAP_SAMPLES; i++) {
      const t = i / STRAP_SAMPLES
      curve.getPoint(t, at)
      curve.getTangent(t, side).cross(viewer).normalize().multiplyScalar(-STRAP_WIDTH / 2)
      position.setXYZ(i * 2, at.x - side.x, at.y - side.y, at.z)
      position.setXYZ(i * 2 + 1, at.x + side.x, at.y + side.y, at.z)
    }
    position.needsUpdate = true
    curve.getPoint(1, crimp.position)
    crimp.rotation.z = Math.atan2(side.y, side.x)
    renderer.render(scene, camera)
  }

  const enter = (next: PrintPhase) => {
    phase = next
    onPrint(next)
  }

  /** Feeds the card out line by line, then lets go of it. */
  const print = (seconds: number) => {
    if (phase === 'waiting') enter('printing')
    printed += seconds
    const done = Math.floor(Math.min(1, printed / PRINT_SECONDS) * PRINT_LINES) / PRINT_LINES
    body.place(still ? 0 : PRINT_DROP + (feed - PRINT_DROP) * (1 - done))
    if (done === 1) {
      if (!still) body.nudge()
      enter('done')
    }
    return true
  }

  let last = performance.now()
  renderer.setAnimationLoop((now) => {
    const seconds = Math.min((now - last) / 1000, 1 / 20)
    last = now
    // The page waits under the loader: drop in once it opens.
    if (canvas.closest('[inert]')) return
    const moving = phase === 'done' ? body.advance(seconds) : print(seconds)
    if (moving || dirty) draw()
    dirty = false
  })

  const ray = new Raycaster()
  const pointer = new Vector2()
  const plane = new Plane(new Vector3(0, 0, 1))
  const aim = (x: number, y: number) => {
    const box = canvas.getBoundingClientRect()
    pointer.set(((x - box.left) / box.width) * 2 - 1, 1 - ((y - box.top) / box.height) * 2)
    ray.setFromCamera(pointer, camera)
  }
  const hit = (x: number, y: number) => {
    aim(x, y)
    return ray.intersectObject(core)[0]
  }

  const listening = new AbortController()
  const { signal } = listening
  let down = { x: 0, y: 0, time: 0 }

  canvas.addEventListener(
    'pointerdown',
    (event) => {
      const found = event.button === 0 && phase === 'done' && !body.grab && hit(event.clientX, event.clientY)
      if (!found) return
      canvas.setPointerCapture(event.pointerId)
      down = { x: event.clientX, y: event.clientY, time: event.timeStamp }
      const local = card.worldToLocal(found.point.clone())
      plane.constant = -found.point.z
      body.grab = {
        u: local.x / CARD.width + 0.5,
        v: local.y / CARD.height + 0.5,
        target: found.point.clone(),
      }
      canvas.style.cursor = 'grabbing'
    },
    { signal },
  )
  canvas.addEventListener(
    'pointermove',
    (event) => {
      if (body.grab) {
        aim(event.clientX, event.clientY)
        ray.ray.intersectPlane(plane, body.grab.target)
      } else {
        canvas.style.cursor = phase === 'done' && hit(event.clientX, event.clientY) ? 'grab' : ''
      }
    },
    { signal },
  )
  canvas.addEventListener(
    'pointerup',
    (event) => {
      if (!body.grab) return
      const moved = Math.hypot(event.clientX - down.x, event.clientY - down.y)
      if (moved < 6 && event.timeStamp - down.time < 300) {
        body.side = 1 - body.side
        dirty = true
      }
    },
    { signal },
  )
  canvas.addEventListener(
    'lostpointercapture',
    () => {
      body.grab = null
      canvas.style.cursor = ''
    },
    { signal },
  )
  // A touch on the card pulls it; anywhere else it scrolls the page.
  canvas.addEventListener(
    'touchstart',
    (event) => {
      const touch = event.touches[0]
      if (hit(touch.clientX, touch.clientY)) event.preventDefault()
    },
    { signal, passive: false },
  )

  return () => {
    listening.abort()
    watcher.disconnect()
    renderer.setAnimationLoop(null)
    for (const map of [frontMap, backMap, strapMap]) map.dispose()
    for (const mesh of [front, back, core, loop, crimp, strap]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    renderer.dispose()
  }
}
