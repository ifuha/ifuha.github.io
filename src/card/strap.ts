// Ported from the React Bits Lanyard: https://reactbits.dev
// Copyright (c) 2026 David Haz, see LICENSE-react-bits.md
import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DataTexture,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  Shape,
  type Texture,
  TorusGeometry,
  Vector2,
  Vector3,
  type WebGLRenderer,
} from 'three'
import { JOINTS, RING, type Simulation } from './physics.ts'

const WIDTH = 0.234
/** Length of one repeat of the print, in strap widths. */
const TILE = 3
const SAMPLES = 72
const EYELET_RADIUS = 0.036
const CLAMP_BODY = 0.15
const BAND_COLUMNS = [0, 0.07, 0.93, 1]
const BAND_BEND = [-0.95, -0.28, 0.28, 0.95]

const seeded = (start: number) => {
  let state = start >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const buildWeaveTexture = () => {
  const size = 128
  const threads = 8
  const random = seeded(19)
  const fiber = Float32Array.from({ length: size * size }, () => random())
  const profile = (f: number) => Math.sqrt(Math.max(0, 1 - 4 * f * f))
  const height = (x: number, y: number) => {
    const px = ((x % size) + size) % size
    const py = ((y % size) + size) % size
    const u = (px / size) * threads
    const v = (py / size) * threads
    const cu = Math.floor(u)
    const cv = Math.floor(v)
    const fu = u - cu - 0.5
    const fv = v - cv - 0.5
    const lift = (cu + cv) % 2 === 0
    const warp = profile(fu) * (0.55 + 0.45 * Math.cos(fv * Math.PI * (lift ? 1 : 0.6)))
    const weft = profile(fv) * (0.55 + 0.45 * Math.cos(fu * Math.PI * (lift ? 0.6 : 1)))
    return (lift ? Math.max(warp, weft * 0.7) : Math.max(weft, warp * 0.7)) + fiber[py * size + px] * 0.08
  }
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (height(x - 1, y) - height(x + 1, y)) * 1.6
      const ny = (height(x, y - 1) - height(x, y + 1)) * 1.6
      const length = Math.hypot(nx, ny, 1)
      const i = (y * size + x) * 4
      data[i] = ((nx / length) * 0.5 + 0.5) * 255
      data[i + 1] = ((ny / length) * 0.5 + 0.5) * 255
      data[i + 2] = ((1 / length) * 0.5 + 0.5) * 255
      data[i + 3] = 255
    }
  }
  const texture = new DataTexture(data, size, size)
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

const traceRoundedRect = (path: Shape, x: number, y: number, width: number, height: number, radius: number) => {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2))
  const k = r * 0.4477
  path.moveTo(x + r, y)
  path.lineTo(x + width - r, y)
  path.bezierCurveTo(x + width - k, y, x + width, y + k, x + width, y + r)
  path.lineTo(x + width, y + height - r)
  path.bezierCurveTo(x + width, y + height - k, x + width - k, y + height, x + width - r, y + height)
  path.lineTo(x + r, y + height)
  path.bezierCurveTo(x + k, y + height, x, y + height - k, x, y + height - r)
  path.lineTo(x, y + r)
  path.bezierCurveTo(x, y + k, x + k, y, x + r, y)
}

const buildClampGeometry = (width: number) => {
  const shape = new Shape()
  const w = width * 1.16
  traceRoundedRect(shape, -w / 2 + 0.014, -CLAMP_BODY / 2 + 0.014, w - 0.028, CLAMP_BODY - 0.028, 0.024)
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 6,
    curveSegments: 10
  })
  geometry.translate(0, 0, -0.01)
  return geometry
}

const buildBandGeometry = (count: number) => {
  const columns = BAND_COLUMNS.length
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * columns * 3), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(count * columns * 3), 3))
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(count * columns * 2), 2))
  const index: number[] = []
  for (let i = 0; i < count - 1; i++) {
    for (let c = 0; c < columns - 1; c++) {
      const a = i * columns + c
      index.push(a, a + columns, a + 1, a + 1, a + columns, a + columns + 1)
    }
  }
  geometry.setIndex(index)
  return geometry
}

const buildEnvironment = (renderer: WebGLRenderer) => {
  const scene = new Scene()
  scene.background = new Color(0.035, 0.035, 0.04)
  const geometry = new PlaneGeometry(1, 1)
  const materials: Material[] = []
  const panel = (intensity: number, position: [number, number, number], scale: [number, number], rotation = 0) => {
    const material = new MeshBasicMaterial({
      color: new Color(intensity, intensity, intensity),
      side: DoubleSide
    })
    materials.push(material)
    const mesh = new Mesh(geometry, material)
    mesh.position.set(...position)
    mesh.scale.set(scale[0], scale[1], 1)
    mesh.lookAt(0, 0, 0)
    mesh.rotateZ(rotation)
    scene.add(mesh)
  }
  panel(2.6, [0, 4.5, 8], [9, 4])
  panel(6, [-5.5, 0.5, 7], [0.9, 14])
  panel(4, [5, -0.5, 8], [0.6, 14])
  panel(3.5, [0, -1, 9], [24, 0.35], Math.PI / 3)
  panel(2.5, [1, 2.5, 9], [24, 0.2], Math.PI / 3)
  panel(1.4, [0, 6, -6], [12, 4])
  panel(0.5, [0, -7, 1], [16, 6])
  panel(0.9, [8, 0, -2], [4, 10])
  const pmrem = new PMREMGenerator(renderer)
  const target = pmrem.fromScene(scene, 0.035)
  pmrem.dispose()
  geometry.dispose()
  materials.forEach(material => material.dispose())
  return target
}

/** The woven strap with its metal clamp, and the ring that belongs on the card. */
export function createStrap(renderer: WebGLRenderer, print: Texture) {
  const environment = buildEnvironment(renderer)
  const weave = buildWeaveTexture()
  weave.repeat.set(2, 2 * TILE)
  print.wrapT = RepeatWrapping
  const fabric = new MeshPhysicalMaterial({
    map: print,
    normalMap: weave,
    normalScale: new Vector2(0.7, 0.7),
    envMap: environment.texture,
    roughness: 0.68,
    sheen: 1,
    sheenRoughness: 0.42,
    sheenColor: new Color(0.08, 0.08, 0.09),
    side: DoubleSide,
  })
  const metal = new MeshStandardMaterial({
    color: '#d9dce2',
    metalness: 1,
    roughness: 0.16,
    envMap: environment.texture,
  })

  const bandGeometry = buildBandGeometry(SAMPLES)
  const band = new Mesh(bandGeometry, fabric)
  band.frustumCulled = false
  const clampMesh = new Mesh(buildClampGeometry(WIDTH), metal)
  clampMesh.position.y = EYELET_RADIUS + CLAMP_BODY / 2 - 0.004
  const eyelet = new Mesh(new TorusGeometry(EYELET_RADIUS, 0.0105, 14, 40), metal)
  const clamp = new Group()
  clamp.add(clampMesh, eyelet)
  const ring = new Mesh(new TorusGeometry(RING.radius, RING.tube, 18, 72), metal)
  ring.position.y = RING.y
  ring.rotation.y = Math.PI / 2 - 0.7

  const controls: Vector3[] = []
  const mouth = new Vector3()
  const tuck = new Vector3()
  const curve = new CatmullRomCurve3(controls, false, 'centripetal')
  const points = Array.from({ length: SAMPLES }, () => new Vector3())
  const sides = Array.from({ length: SAMPLES }, () => new Vector3())
  const bends = BAND_BEND.map((angle): [number, number] => [Math.cos(angle), Math.sin(angle)])
  const work = {
    tangent: new Vector3(),
    toCamera: new Vector3(),
    basis: new Matrix4(),
    up: new Vector3(),
    across: new Vector3(),
    facing: new Vector3(),
    end: new Vector3(),
  }

  const update = (sim: Simulation, camera: PerspectiveCamera) => {
    const hang = sim.nodes[JOINTS]
    const reach = EYELET_RADIUS + CLAMP_BODY + 0.05
    let guide = JOINTS - 1
    while (guide > 0 && sim.nodes[guide].distanceTo(hang) < reach * 1.1) guide--
    const axis = work.up.subVectors(sim.nodes[guide], hang)
    if (axis.lengthSq() < 1e-8) axis.set(0, 1, 0).applyQuaternion(sim.body.quaternion)
    axis.normalize()
    mouth.copy(hang).addScaledVector(axis, reach)
    tuck.copy(hang).addScaledVector(axis, EYELET_RADIUS + CLAMP_BODY * 0.35)
    controls.length = 0
    for (let i = 0; i <= guide; i++) controls.push(sim.nodes[i])
    controls.push(mouth, tuck)
    curve.updateArcLengths()
    for (let i = 0; i < SAMPLES; i++) curve.getPointAt(i / (SAMPLES - 1), points[i])
    const length = curve.getLength()
    const held = 1 - mouth.distanceTo(tuck) / Math.max(length, 0.001)
    const position = bandGeometry.getAttribute('position')
    const normal = bandGeometry.getAttribute('normal')
    const uv = bandGeometry.getAttribute('uv')
    const columns = BAND_COLUMNS.length
    const restLength = sim.rest * JOINTS
    const repeats = restLength / (WIDTH * TILE)
    const width = WIDTH / Math.pow(Math.max(1, length / Math.max(restLength, 0.001)), 0.35)
    const { tangent, toCamera, across, facing } = work
    for (let i = 0; i < SAMPLES; i++) {
      tangent.subVectors(points[Math.min(SAMPLES - 1, i + 1)], points[Math.max(0, i - 1)])
      if (tangent.lengthSq() < 1e-12) tangent.set(0, -1, 0)
      tangent.normalize()
      toCamera.subVectors(camera.position, points[i]).normalize()
      const side = sides[i].crossVectors(toCamera, tangent)
      if (side.lengthSq() < 1e-10) {
          if (i > 0) side.copy(sides[i - 1])
          else side.set(1, 0, 0)
        }
      side.normalize()
      if (i > 0 && side.dot(sides[i - 1]) < 0) side.negate()
      const angle = -sim.twist * Math.pow(Math.min(1, i / (SAMPLES - 1) / held), 1.3)
      facing.crossVectors(tangent, side)
      across.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(facing, Math.sin(angle))
      facing.crossVectors(tangent, across)
      const p = points[i]
      const v = (1 - i / (SAMPLES - 1)) * repeats
      for (let c = 0; c < columns; c++) {
        const k = i * columns + c
        const offset = (BAND_COLUMNS[c] - 0.5) * width
        const [bendCos, bendSin] = bends[c]
        position.setXYZ(k, p.x + across.x * offset, p.y + across.y * offset, p.z + across.z * offset)
        normal.setXYZ(
          k,
          facing.x * bendCos + across.x * bendSin,
          facing.y * bendCos + across.y * bendSin,
          facing.z * bendCos + across.z * bendSin
        )
        uv.setXY(k, BAND_COLUMNS[c], v)
      }
    }
    work.end.copy(across)
    position.needsUpdate = true
    normal.needsUpdate = true
    uv.needsUpdate = true

    across.copy(work.end).addScaledVector(axis, -work.end.dot(axis)).normalize()
    facing.crossVectors(across, axis).normalize()
    work.basis.makeBasis(across, axis, facing)
    clamp.quaternion.setFromRotationMatrix(work.basis)
    clamp.position.copy(hang)
  }

  const dispose = () => {
    for (const mesh of [band, clampMesh, eyelet, ring]) mesh.geometry.dispose()
    for (const item of [fabric, metal, weave, environment]) item.dispose()
  }

  return { band, clamp, ring, update, dispose }
}
