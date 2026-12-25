import {
  AmbientLight,
  CanvasTexture,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshLambertMaterial,
  Path,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { landscape } from '../landscape/art.ts'
import type { PrintPhase } from '../PrinterSlot.tsx'
import { drawBack, drawFront, drawStrap } from './faces.ts'
import {
  CARD,
  configureSimulation,
  createSimulation,
  flip,
  PHYSICS,
  placeHanging,
  stepSimulation,
} from './physics.ts'
import { createStrap } from './strap.ts'

const VIEW_HEIGHT = 3.356
const VIEW_WIDTH = 1.951
const REST_Y = -0.293
const FOV = 30
const PRINT_SECONDS = 2.4
const PRINT_LINES = 32
/** Where printing stops short, leaving the card a little way to drop. */
const PRINT_DROP = 0.14
const SLOT = { width: 0.37, height: 0.07, y: CARD.height / 2 - 0.1 }

function outline() {
  const { width: w, height: h } = CARD
  const shape = new Shape()
  const r = 0.03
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

async function loadImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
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
  const [icon, landscapeColor] = await Promise.all([
    loadImage('/icon.png'),
    loadImage(landscape.color),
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
  const backMap = texture(drawBack(landscapeColor))
  const front = new Mesh(plate, new MeshLambertMaterial({ map: frontMap }))
  front.position.z = CARD.thickness / 2 + 0.001
  const back = new Mesh(plate, new MeshLambertMaterial({ map: backMap }))
  back.position.z = -CARD.thickness / 2 - 0.001
  back.rotation.y = Math.PI
  const core = new Mesh(
    new ExtrudeGeometry(shape, { depth: CARD.thickness, bevelEnabled: false }),
    new MeshLambertMaterial({ color: 0xd8d8d2 }),
  )
  core.position.z = -CARD.thickness / 2

  const strapMap = texture(drawStrap())
  const strap = createStrap(renderer, strapMap)
  const card = new Group()
  card.add(front, back, core, strap.ring)
  scene.add(card, strap.clamp, strap.band)

  const sim = createSimulation()
  const physics = { ...PHYSICS, breeze: still ? 0 : PHYSICS.breeze }
  let time = 0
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
    configureSimulation(sim, view / 2 + 0.117, REST_Y)
    feed = view / 2 - (REST_Y - CARD.height / 2)
    if (phase !== 'done') placeHanging(sim, feed)
    dirty = true
  }
  const watcher = new ResizeObserver(resize)
  watcher.observe(canvas)
  resize()

  const draw = () => {
    card.position.copy(sim.body.position)
    card.quaternion.copy(sim.body.quaternion)
    strap.update(sim, camera)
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
    placeHanging(sim, still ? 0 : PRINT_DROP + (feed - PRINT_DROP) * (1 - done))
    if (done === 1) {
      if (!still) sim.body.angular.set(0, 1.5, 0.4)
      enter('done')
    }
    return true
  }

  /** Moves the hanging card on, and tells whether that can be seen. */
  const swing = (seconds: number) => {
    time += seconds
    stepSimulation(sim, seconds, physics, time)
    return physics.breeze > 0 || sim.grab !== null || sim.calm < 1.2
  }

  let last = performance.now()
  renderer.setAnimationLoop((now) => {
    const seconds = Math.min((now - last) / 1000, 1 / 30)
    last = now
    // The page waits under the loader: drop in once it opens.
    if (canvas.closest('[inert]')) return
    const moving = phase === 'done' ? swing(seconds) : print(seconds)
    if (moving || dirty) draw()
    dirty = false
  })

  const ray = new Raycaster()
  const pointer = new Vector2()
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
  let down = { x: 0, y: 0, time: 0, point: new Vector3() }

  canvas.addEventListener(
    'pointerdown',
    (event) => {
      const found = event.button === 0 && phase === 'done' && !sim.grab && hit(event.clientX, event.clientY)
      if (!found) return
      canvas.setPointerCapture(event.pointerId)
      down = { x: event.clientX, y: event.clientY, time: event.timeStamp, point: found.point }
      const { position, quaternion } = sim.body
      sim.grab = {
        local: found.point.clone().sub(position).applyQuaternion(quaternion.clone().invert()),
        rotation: quaternion.clone(),
        reach: found.distance,
        from: found.point.clone(),
        target: found.point.clone(),
      }
      canvas.style.cursor = 'grabbing'
    },
    { signal },
  )
  canvas.addEventListener(
    'pointermove',
    (event) => {
      if (sim.grab) {
        aim(event.clientX, event.clientY)
        ray.ray.at(sim.grab.reach, sim.grab.target)
      } else {
        canvas.style.cursor = phase === 'done' && hit(event.clientX, event.clientY) ? 'grab' : ''
      }
    },
    { signal },
  )
  canvas.addEventListener(
    'pointerup',
    (event) => {
      if (!sim.grab) return
      const moved = Math.hypot(event.clientX - down.x, event.clientY - down.y)
      if (moved < 6 && event.timeStamp - down.time < 300) {
        flip(sim, down.point, camera.position)
      }
    },
    { signal },
  )
  canvas.addEventListener(
    'lostpointercapture',
    () => {
      sim.grab = null
      sim.calm = 0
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
    for (const mesh of [front, back, core]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    strap.dispose()
    renderer.dispose()
  }
}
