import { Quaternion, Matrix4, Vector3 } from 'three'

export const CARD = { width: 4.1, height: 5.9 }
/** From the end of the strap down to the top edge of the card. */
export const HOOK = 0.3

const SEGMENTS = 10
const STEP = 1 / 120
const ITERATIONS = 30
const GRAVITY = 32
const DRAG = 0.9875
/** Extra drag on turning, so tilting never feeds the swing. */
const TURN_DRAG = 0.985
const MAX_STRETCH = 3

type Point = { at: Vector3; was: Vector3; weight: number }
type Grab = { u: number; v: number; target: Vector3 }

const point = (weight: number): Point => ({ at: new Vector3(), was: new Vector3(), weight })
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))

/**
 * A card hanging from a strap, as points moved by Verlet integration.
 * The strap is a chain; the card is its four corners, held rigid.
 */
export class HangingCard {
  readonly strap = Array.from({ length: SEGMENTS + 1 }, (_, i) => point(i === 0 ? 0 : 1))
  readonly center = new Vector3()
  readonly rotation = new Quaternion()
  grab: Grab | null = null
  /** 0 shows the front, 1 the back. */
  side = 0

  // top left, top right, bottom right, bottom left
  private corners = Array.from({ length: 4 }, () => point(0.25))
  private links: [Point, Point, number][]
  private length = 1
  private stretch = 1
  private spare = 0
  private x = new Vector3()
  private y = new Vector3()
  private z = new Vector3()

  constructor() {
    const [tl, tr, br, bl] = this.corners
    const diagonal = Math.hypot(CARD.width, CARD.height)
    this.links = [
      [tl, tr, CARD.width],
      [bl, br, CARD.width],
      [tl, bl, CARD.height],
      [tr, br, CARD.height],
      [tl, br, diagonal],
      [tr, bl, diagonal],
    ]
  }

  /** Moves the anchor. The card then rests with its center at `restY`. */
  hang(anchorY: number, restY: number) {
    this.strap[0].at.set(0, anchorY, 0)
    this.length = anchorY - (restY + CARD.height / 2 + HOOK)
  }

  /** Puts the card and its strap at rest, `lift` above where they hang. */
  place(lift = 0) {
    const top = this.strap[0].at.y
    this.strap.forEach((p, i) => {
      p.at.set(0, top - (i / SEGMENTS) * this.length + (i ? lift : 0), 0)
      p.was.copy(p.at)
    })
    const edge = top - this.length - HOOK + lift
    this.corners.forEach((p, i) => {
      const right = i === 1 || i === 2
      p.at.set((right ? 0.5 : -0.5) * CARD.width, edge - (i > 1 ? CARD.height : 0), 0)
      p.was.copy(p.at)
    })
    this.pose()
  }

  /** Gives the card a small shove, so that it swings when let go. */
  nudge() {
    for (const p of this.corners) {
      p.was.x += 0.012
      p.was.z += Math.sign(p.at.x) * 0.02
    }
  }

  /** Advances the simulation and tells whether anything still moves visibly. */
  advance(seconds: number) {
    this.spare = Math.min(this.spare + seconds, 1 / 20)
    while (this.spare >= STEP) {
      this.spare -= STEP
      this.step()
    }
    this.pose()
    const speed = Math.max(
      ...[...this.corners, ...this.strap].map((p) => p.at.distanceToSquared(p.was)),
    )
    return this.grab !== null || speed > 1e-8 || this.stretch > 1.001
  }

  private step() {
    const points = [...this.strap, ...this.corners]
    const delta = new Vector3()
    for (const p of points) {
      if (p.weight === 0) continue
      delta.subVectors(p.at, p.was).multiplyScalar(DRAG).clampLength(0, 0.6)
      p.was.copy(p.at)
      p.at.add(delta)
      p.at.y -= GRAVITY * STEP * STEP
    }
    this.calm()
    this.turn()

    // The strap gives while the card is pulled and snaps back on release.
    let wanted = 1
    if (this.grab) {
      const [tl, tr] = this.corners
      const offset = delta
        .addVectors(tl.at, tr.at)
        .multiplyScalar(0.5)
        .sub(this.held(this.grab, new Vector3()))
      const reach = offset.add(this.grab.target).distanceTo(this.strap[0].at) - HOOK
      wanted = clamp(reach / this.length, 1, MAX_STRETCH)
    }
    this.stretch += (wanted - this.stretch) * (this.grab ? 0.3 : 0.05)

    const segment = (this.length * this.stretch) / SEGMENTS
    for (let i = 0; i < ITERATIONS; i++) {
      if (this.grab) this.pull(this.grab)
      for (let k = 0; k < SEGMENTS; k++) this.link(this.strap[k], this.strap[k + 1], segment)
      this.hook()
      for (const [a, b, length] of this.links) this.link(a, b, length)
      this.flatten()
    }
  }

  /** Slows the corners relative to the card's own center. */
  private calm() {
    const drift = new Vector3()
    for (const p of this.corners) drift.add(p.at).sub(p.was)
    drift.multiplyScalar(0.25)
    const own = new Vector3()
    for (const p of this.corners) {
      own.subVectors(p.at, p.was).sub(drift)
      p.was.addScaledVector(own, 1 - TURN_DRAG)
    }
  }

  /** Swinging tilts the card in depth; a soft spring turns the wanted side back to the viewer. */
  private turn() {
    this.pose()
    const swing = new Vector3()
    for (const p of this.corners) swing.add(p.at).sub(p.was)
    swing.multiplyScalar(0.25)

    const facing = this.side * Math.PI
    let yaw = Math.atan2(-this.x.z, this.x.x) - facing
    yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw))
    const pitch = Math.asin(clamp(this.y.z, -1, 1))
    const spinY = -yaw * 0.0016 + clamp(swing.x, -0.08, 0.08) * 0.012
    const spinX = -pitch * 0.0025 - clamp(swing.y, -0.08, 0.08) * 0.008

    const arm = new Vector3()
    const up = new Vector3(0, 1, 0)
    // The card's horizontal as the viewer sees it, whichever side is shown.
    const across = new Vector3().crossVectors(this.y, new Vector3(0, 0, 1))
    const push = new Vector3()
    for (const p of this.corners) {
      arm.subVectors(p.at, this.center)
      p.at.addScaledVector(push.crossVectors(up, arm), spinY)
      p.at.addScaledVector(push.crossVectors(across, arm), spinX)
    }
  }

  private link(a: Point, b: Point, length: number) {
    const total = a.weight + b.weight
    const gap = new Vector3().subVectors(b.at, a.at)
    const distance = gap.length() || 1e-6
    gap.multiplyScalar((distance - length) / distance / total)
    a.at.addScaledVector(gap, a.weight)
    b.at.addScaledVector(gap, -b.weight)
  }

  /** Ties the end of the strap to the middle of the card's top edge. */
  private hook() {
    const end = this.strap[SEGMENTS]
    const [tl, tr] = this.corners
    const gap = new Vector3().addVectors(tl.at, tr.at).multiplyScalar(0.5).sub(end.at)
    const distance = gap.length() || 1e-6
    gap.multiplyScalar((distance - HOOK) / distance / (end.weight + tl.weight / 2))
    end.at.addScaledVector(gap, end.weight)
    tl.at.addScaledVector(gap, -tl.weight / 2)
    tr.at.addScaledVector(gap, -tr.weight / 2)
  }

  /** Keeps the four corners a parallelogram, and so in one plane. */
  private flatten() {
    const [tl, tr, br, bl] = this.corners
    const error = new Vector3().add(tl.at).add(br.at).sub(tr.at).sub(bl.at).multiplyScalar(0.25)
    tl.at.sub(error)
    br.at.sub(error)
    tr.at.add(error)
    bl.at.add(error)
  }

  private shares({ u, v }: Grab) {
    return [(1 - u) * v, u * v, u * (1 - v), (1 - u) * (1 - v)]
  }

  private held(grab: Grab, out: Vector3) {
    const shares = this.shares(grab)
    out.set(0, 0, 0)
    this.corners.forEach((p, i) => out.addScaledVector(p.at, shares[i]))
    return out
  }

  private pull(grab: Grab) {
    const shares = this.shares(grab)
    const total = shares.reduce((sum, s) => sum + s * s, 0)
    const gap = new Vector3().subVectors(grab.target, this.held(grab, new Vector3()))
    this.corners.forEach((p, i) => p.at.addScaledVector(gap, (shares[i] / total) * 0.35))
  }

  /** Reads the card's center and rotation off its corners. */
  private pose() {
    const [tl, tr, br, bl] = this.corners.map((p) => p.at)
    this.center.set(0, 0, 0).add(tl).add(tr).add(br).add(bl).multiplyScalar(0.25)
    this.x.copy(tr).add(br).sub(tl).sub(bl).normalize()
    this.y.copy(tl).add(tr).sub(bl).sub(br)
    this.y.addScaledVector(this.x, -this.y.dot(this.x)).normalize()
    this.z.crossVectors(this.x, this.y)
    this.rotation.setFromRotationMatrix(new Matrix4().makeBasis(this.x, this.y, this.z))
  }
}
