// William J. Godfrey Graduate and Executive Education Center, IU BL450 (2002).
// Plan is the IU GIS footprint. Elevations follow two Kelley School photos:
// Tenth Street entrance tower and ramp
//   https://kelley.iu.edu/images/shared/home/about/visit/godfrey-768x768.jpg
//   https://kelley.iu.edu/images/bloomington/programs/full-time-mba/events/experience-weekend/godfrey-exterior-600x400.jpg
// Split face limestone courses alternate with smooth ashlar. The top floor is
// set back behind the piers under a white pergola. Heights are scaled from
// the photos against a 4.2 m floor and are approximate.
import * as T from 'three/webgpu'
import { add, box, m, material, rail, type Mat, type Point } from './builder'
import { level, randomSource } from './site'

const pi = Math.PI
const S = 0,
  E = pi / 2,
  N = pi,
  W = -pi / 2
const stone = m.stone,
  glass = m.pane
const frame = material(0x8c9294, '', 0.38, 0.6)
const pergola = material(0xf1efe8, '', 0.62, 0.05)
const amber = material(0xe7bc78, '', 0.31, 0.18)
amber.emissive.set(0x9d611b)
const smooth = 1.12,
  split = 0.86

// Ramp landing in front of the entrance tower, sampled from the terrain
// at 634.6, -600 (13.4 m). Every height below is relative to it.
const parapet = 12.6,
  tower = 16.4

// GIS plan with the Fee Lane front straightened (its jogs are under 1 m)
// and the entrance tower cut out, since the tower is built separately.
const plan: [number, number][] = [
  [591.38, -701.14], [638.35, -700.74], [639.1, -700.0], [639.1, -613.3], [630.29, -613.3],
  [630.29, -612.46], [600.25, -612.39], [600.27, -615.82], [596.48, -615.86],
  [596.66, -641.24], [600.47, -641.2], [600.6, -657.05], [596.79, -657.08], [597.02, -697.68],
  [591.37, -697.8],
]
// The top floor on Tenth Street is pulled back 2.4 m behind the piers.
const upper = plan.map(([x, z]): [number, number] => (z > -613 && x < 631 ? [x, -614.8] : [x, z]))
// Corner points the old plan used for the terrain search.
const corners: [number, number][] = [
  [591.38, -701.14], [639.2, -696.98], [639.2, -650.99], [638.91, -605.88], [630.36, -606.23],
  [600.25, -612.39], [596.48, -615.86], [596.79, -657.08], [591.37, -697.8],
]

export function godfrey(_root: T.Group) {
  const random = randomSource(450)
  const y0 = level(634.6, -600)
  let low = Infinity
  for (const [x, z] of corners) low = Math.min(low, level(x, z))
  const footing = low - y0 - 0.6

  function face(x: number, z: number, a: number) {
    const cs = Math.cos(a),
      sn = Math.sin(a)
    const p = (u: number, y: number, v: number): Point => [x + u * cs + v * sn, y0 + y, z - u * sn + v * cs]
    function b(mat: Mat, u: number, y: number, v: number, w: number, h: number, d: number, tint = 1) {
      box(mat, ...p(u, y, v), w, h, d, 0, tint, a, mat === stone ? 2.3 : 1.8)
    }
    // A window set into the wall with a light frame and mullions.
    function light(u: number, lo: number, hi: number, w: number, n: number, v = 0, lit = 0.04) {
      const h = hi - lo,
        y = (hi + lo) / 2
      b(frame, u, y, v + 0.03, w + 0.1, h + 0.1, 0.08, 0.9)
      b(random() < lit ? amber : glass, u, y, v + 0.06, w - 0.06, h - 0.06, 0.04, 0.7 + random() * 0.55)
      for (let j = 1; j < n; j++) b(frame, u + (j / n - 0.5) * w, y, v + 0.09, 0.07, h - 0.04, 0.06, 0.9)
      b(stone, u, lo - 0.07, v + 0.13, w + 0.24, 0.12, 0.26, smooth)
    }
    // Split face courses: short blocks in running bond with a little relief
    // and tone change from block to block.
    function rough(u: number, lo: number, hi: number, w: number, v: number, d = 0.2) {
      const rows = Math.max(1, Math.round((hi - lo) / 0.62)),
        step = (hi - lo) / rows
      for (let r = 0; r < rows; r++) {
        const unit = Math.min(w, 0.9 + random() * 0.7)
        let at = -w / 2,
          first = r % 2 && w > unit * 1.5 ? unit / 2 : unit
        while (at < w / 2 - 0.01) {
          const cw = Math.min(first, w / 2 - at)
          b(stone, u + at + cw / 2, lo + step * (r + 0.5), v + d / 2 + random() * 0.045, cw - 0.02, step - 0.025, d, split * (0.92 + random() * 0.16))
          at += cw
          first = unit
        }
      }
    }
    return { p, b, light, rough }
  }
  type Face = ReturnType<typeof face>

  // Core volume: full plan to the terrace, set back plan above it.
  for (const [pts, lo, hi] of [
    [plan, footing, 8.6],
    [upper, 8.6, parapet - 0.4],
  ] as const) {
    const shape = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)))
    const g = new T.ExtrudeGeometry(shape, { depth: hi - lo, bevelEnabled: false })
    g.rotateX(-pi / 2)
    add(g, stone, [0, y0 + lo, 0], smooth, 2.3)
  }
  // Roof membrane just inside the parapet so it reads as a flat roof.
  box(m.cast, 617.6, y0 + parapet - 0.3, -656.5, 39, 0.2, 86, 0, 0.78)
  for (const [x, z, w, d] of [
    [611, -672, 7.2, 5.4],
    [624, -648, 5.6, 4.4],
    [609, -634, 4.2, 3.6],
  ])
    box(m.cast, x, y0 + parapet + 0.6, z, w, 1.6, d, 0, 0.7)

  // Bay rhythm shared by Tenth Street and Fee Lane: a pair of tall narrow
  // lights at the entrance floor, one wide three-part light above, and a
  // glass top floor set back behind the piers under a pergola.
  function bays(f: Face, from: number, to: number, n: number, terrace: boolean, base: number) {
    const pitch = (to - from) / n
    f.b(stone, (from + to) / 2, (base + 0.5) / 2, 0.08, to - from, 0.5 - base, 0.16, split)
    for (let j = 0; j <= n; j++) {
      const u = from + j * pitch
      f.rough(u, 0.5, 4.3, 0.92, 0.14, 0.34)
      f.b(stone, u, 4.55, 0.3, 0.98, 0.5, 0.42, smooth)
      f.rough(u, 4.8, 8.3, 0.92, 0.14, 0.34)
      f.b(stone, u, 10.4, 0.3, 0.84, 4.2, 0.4, smooth)
    }
    for (let j = 0; j < n; j++) {
      const u = from + (j + 0.5) * pitch,
        w = pitch - 0.92
      for (const k of [-1, 1]) f.light(u + k * pitch * 0.2, 0.8, 4.05, pitch * 0.27, 2)
      f.rough(u, 0.5, 4.3, pitch * 0.1, 0.04, 0.14)
      f.rough(u, 4.3, 4.9, w, 0.02, 0.14)
      f.light(u, 5.05, 7.45, pitch * 0.66, 3)
      f.rough(u, 7.55, 8.35, w, 0.02, 0.14)
      f.b(stone, u, 8.45, 0.16, w, 0.2, 0.42, smooth)
      if (terrace) {
        // Rail at the terrace edge, glass wall pulled back 2.4 m.
        for (const y of [9.4, 9.55]) f.b(frame, u, y, 0.26, w, 0.04, 0.05)
        for (let i = 0; i <= 6; i++) f.b(frame, u + (i / 6 - 0.5) * (w - 0.1), 9.0, 0.26, 0.04, 1.1, 0.04)
        f.light(u, 8.9, 11.3, w - 0.5, 4, -2.4, 0.06)
        for (let i = 0; i <= 9; i++)
          f.b(pergola, u + (i / 9 - 0.5) * (w - 0.3), 11.7, -1.0, 0.12, 0.2, 2.6)
        f.b(pergola, u, 11.85, 0.1, w, 0.18, 0.2)
      } else f.light(u, 8.9, 11.3, pitch * 0.66, 3, 0, 0.06)
    }
    f.b(stone, (from + to) / 2, parapet - 0.45, 0.22, to - from + 0.4, 0.9, 0.6, smooth)
    f.b(m.white, (from + to) / 2, parapet + 0.04, 0.24, to - from + 0.5, 0.12, 0.66)
  }

  // Tenth Street front, west of the tower. A plain corner block closes the
  // west end, then five bays.
  const front = face(615.275, -612.42, S)
  bays(front, -10.4, 15.02, 5, true, low - y0)
  front.b(stone, -12.7, (footing + 12.4) / 2, -1.0, 4.7, 12.4 - footing, 2.8, smooth)
  for (const y of [1, 5.2, 9.2]) front.light(-12.7, y, y + 2.4, 1.0, 1)
  front.rough(-12.7, 4.3, 4.9, 4.6, 0.6, 0.12)
  front.b(stone, -12.7, parapet + 0.25, 0.22, 4.9, 1.3, 0.62, smooth)

  // Entrance tower. Smooth flanking piers with split face courses, a two
  // storey recessed portal, and a glass lantern under a stone parapet.
  const t = face(634.6, -605.9, S)
  const tw = 8.6
  // Solid behind the portal, flanking piers, and the head above it.
  box(stone, 634.6, y0 + (tower + footing) / 2, -610.4, tw, tower - footing, 5.8, 0, smooth, 0, 2.3)
  t.b(stone, 0, (8.6 + tower) / 2, -0.8, tw, tower - 8.6, 1.6, smooth)
  t.b(m.paving, 0, -0.05, -0.8, 4.3, 0.1, 1.6)
  for (const k of [-1, 1]) {
    const u = k * 3.2
    t.b(stone, u, (footing + 8.6) / 2, -0.69, 2.2, 8.6 - footing, 1.82, smooth)
    t.rough(u, 1.6, 3.4, 2.2, 0.22, 0.1)
    t.rough(u, 5.8, 7.6, 2.2, 0.22, 0.1)
    t.b(stone, u, 0.25, 0.75, 1.5, 0.9, 0.7, smooth)
    t.b(stone, u, 0.78, 0.75, 1.0, 0.2, 0.5, 1.2)
  }
  // Portal: back wall 1.6 m in, glass doors and a second storey light.
  t.b(stone, 0, 8.35, -0.7, 4.3, 0.5, 1.6, 1.0)
  for (const k of [-1, 1]) {
    const u = k * 1.05
    t.b(frame, u, 1.3, -1.32, 1.9, 2.6, 0.08)
    t.b(glass, u, 1.3, -1.28, 1.76, 2.46, 0.04, 1.1)
    t.b(frame, u, 1.3, -1.24, 0.06, 2.46, 0.05)
    for (const s of [-1, 1]) t.b(m.brass, u + s * 0.14, 1.1, -1.2, 0.04, 0.7, 0.06)
  }
  t.light(0, 2.85, 3.9, 4.0, 2, -1.32, 0)
  t.rough(0, 3.95, 4.9, 4.2, -1.36, 0.06)
  t.light(0, 5.0, 7.8, 4.0, 3, -1.32, 0)
  // Upper tower: split face band, smooth band, wrap-around glass lantern.
  t.rough(0, 8.6, 10.2, tw, 0.0, 0.12)
  t.b(stone, 0, 10.5, 0.1, tw + 0.1, 0.6, 0.24, smooth)
  t.light(0, 11.0, 13.4, tw - 1.0, 5, 0.06, 0)
  t.b(stone, 0, 14.9, 0.1, tw + 0.1, 3.0, 0.22, smooth)
  t.b(m.white, 0, tower + 0.06, 0.1, tw + 0.3, 0.12, 0.4)
  for (const side of [-1, 1]) {
    const f = face(634.6 + side * tw * 0.5, -609.6, side > 0 ? E : W)
    f.light(0, 11.0, 13.4, 5.6, 3, 0.06, 0)
    f.rough(0, 8.6, 10.2, 7.4, 0, 0.12)
    for (const y of [1, 5.2]) f.light(-1.6, y, y + 2.6, 1.0, 1)
  }

  // Fee Lane front. Bays follow the shallow pier projections in the GIS
  // plan. The skywalk to Hodge joins between -651 and -667.
  for (const [z0, z1, n] of [
    [-613.3, -627.5, 3],
    [-627.5, -650.6, 4],
    [-667, -682, 3],
    [-682, -700.0, 3],
  ] as const) {
    const f = face(639.1, (z0 + z1) / 2, E)
    bays(f, -(z0 - z1) / 2, (z0 - z1) / 2, n, false, low - y0)
  }
  // Under the skywalk the entrance floor continues as a solid wall.
  {
    const f = face(639.1, -658.8, E)
    f.rough(0, 0.4, 4.4, 15.6, 0, 0.12)
    for (const k of [-1, 1]) f.light(k * 3.6, 0.8, 3.9, 1.1, 1)
  }

  // Simpler north and west elevations, which face service lanes and the
  // lawn. The ground drops a full storey on this side.
  function plain(f: Face, w: number, n: number, ground: number) {
    const pitch = w / n
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5 - n / 2) * pitch
      for (const y of [-3.4, 0.8, 5.05, 8.9]) {
        if (y < ground + 0.4) continue
        f.light(u, y, y + 2.4, pitch * 0.56, 2)
      }
    }
    for (const y of [0.4, 4.6, 8.5]) f.rough(0, y - 0.3, y + 0.3, w, 0.02, 0.12)
    f.b(stone, 0, parapet - 0.45, 0.22, w + 0.3, 0.9, 0.5, smooth)
  }
  plain(face(614.86, -700.94, N), 46.9, 9, level(615, -705) - y0)
  plain(face(596.9, -677.4, W), 40.5, 8, level(593, -677) - y0)
  plain(face(596.57, -628.5, W), 25.4, 5, level(593, -628) - y0)
  plain(face(600.53, -649.1, W), 15.8, 3, level(597, -649) - y0)
  plain(face(598.37, -615.84, S), 3.8, 1, level(598, -620) - y0)

  // Paved entrance ramp from Tenth Street with split face retaining walls,
  // stone caps and steel handrails.
  const walk = [630.9, 638.3]
  const zs = [-606, -591.5]
  const steps = 8
  for (let i = 0; i < steps; i++) {
    const z = zs[0] + ((zs[1] - zs[0]) * (i + 0.5)) / steps
    const len = Math.abs(zs[1] - zs[0]) / steps
    let hi = -Infinity
    for (let x = walk[0]; x <= walk[1]; x += 1.8) hi = Math.max(hi, level(x, z))
    box(m.paving, (walk[0] + walk[1]) / 2, hi - 0.25, z, walk[1] - walk[0], 0.56, len + 0.02, 0, 1.02)
    for (let k = 0; k < 3; k++)
      box(stone, walk[0] + 0.2 + k * 3.6, hi + 0.035, z, 0.24, 0.01, len, 0, 1.18)
    for (const [x, tall] of [
      [630.6, 1.0],
      [638.6, 0.62],
    ]) {
      const foot = Math.min(level(x - 1.2, z), level(x + 1.2, z)) - 0.3
      const top = hi + tall
      box(stone, x, (foot + top) / 2, z, 0.62, top - foot, len - 0.03, 0, split * (0.9 + random() * 0.15))
      box(stone, x, top + 0.07, z, 0.76, 0.14, len + 0.02, 0, smooth)
      rail(m.iron, [x, top + 0.14, z - len / 2], [x, top + 0.14, z + len / 2], 0.022)
    }
  }
}
