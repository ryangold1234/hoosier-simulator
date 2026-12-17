import * as T from 'three/webgpu'
import { add, box, m, material, rail, type Mat, type Point } from './builder'
import { level } from './site'
const ft = 0.3048
const mullion = material(0x43525a, '', 0.38, 0.53),
  green = material(0x194439),
  crimson = material(0x86162b),
  blue = material(0x587682, '', 0.18, 0.46),
  lit = material(0xffdf96)
lit.emissive.set(0xffce85)
blue.envMapIntensity = 1.3
const paints = [m.white, m.iron, crimson, blue, mullion]

function parked(x: number, y: number, z: number, i: number) {
  const paint = paints[i % paints.length]
  box(paint, x, y + 0.64, z, 1.85, 0.68, 4.32, 0.14)
  box(m.pane, x, y + 1.13, z, 1.67, 0.64, 2.55, 0.16)
  box(paint, x, y + 1.48, z, 1.58, 0.1, 2.3, 0.045)
  for (const s of [-1, 1]) {
    box(paint, x + 0.84 * s, y + 1.19, z, 0.08, 0.63, 0.12)
    for (const t of [-1, 1]) {
      rail(
        m.iron,
        [x + s * 0.74, y + 0.34, z + t * 1.39],
        [x + s * 0.97, y + 0.34, z + t * 1.39],
        0.34,
        0.34,
        12,
      )
      box(t > 0 ? crimson : m.white, x + s * 0.63, y + 0.76, z + t * 2.16, 0.41, 0.18, 0.04)
    }
  }
}

function lamp(x: number, z: number) {
  const y = level(x, z)
  rail(green, [x, y - 0.18, z], [x, y + 5.2, z], 0.117, 0.07)
  rail(green, [x, y, z], [x, y + 0.64, z], 0.24, 0.16)
  rail(green, [x, y + 5.15, z], [x, y + 5.33, z], 0.12, 0.31)
  rail(lit, [x, y + 5.33, z], [x, y + 5.95, z], 0.24, 0.32)
  rail(green, [x, y + 5.95, z], [x, y + 6.13, z], 0.39, 0.055)
  for (const h of [2.64, 4.8]) box(green, x + 0.5, y + h, z, 1.15, 0.04, 0.05)
  box(crimson, x + 0.56, y + 3.72, z, 0.91, 2.1, 0.045)
  for (const s of [-1, 1]) {
    for (const u of [-0.23, 0, 0.23])
      box(m.white, x + 0.56 + u, y + 3.88, z + s * 0.03, 0.063, u === 0 ? 1.02 : 0.54, 0.02)
    for (const h of [3.63, 3.38])
      box(m.white, x + 0.56, y + h, z + s * 0.03, h === 3.63 ? 0.5 : 0.24, 0.065, 0.02)
  }
}

export function surfaceLot() {
  // Grade each row to the slope of the lot rather than floating the west end.
  for (let i = 0; i < 12; i++) {
    const u = 725 + i * 2.81
    for (const v of [-749, -743, -737, -731]) {
      const h = level(u, v)
      box(m.street, u, h - 0.15, v, 2.83, 0.39, 6.03)
      if (v === -749 || v === -731) {
        box(m.white, u - 1.37, h + 0.06, v, 0.084, 0.027, 5.8)
        if ((i + v) % 4) parked(u, h + 0.05, v, i)
      }
    }
  }
}
export function chilledWater() {
  const [x, z, w, d] = [314, -933, 232 * ft, 80 * ft]
  const y = level(x, z),
    height = 10.45
  const angle = -0.02
  function at(u: number, h: number, v: number): Point {
    return [x + u * Math.cos(angle) + v * Math.sin(angle), y + h, z - u * Math.sin(angle) + v * Math.cos(angle)]
  }
  function block(mat: Mat, u: number, h: number, v: number, a: number, b: number, c: number) {
    box(mat, ...at(u, h, v), a, b, c, 0, 1, angle)
  }
  block(m.brick, 0, height / 2 - 3, 0, w, height + 6, d)
  block(m.cast, 0, height, 0, w + 0.65, 0.65, d + 0.65)
  block(m.iron, 0, height + 0.41, 0, w, 0.22, d)
  for (const s of [-1, 1]) {
    for (let i = -5; i <= 5; i++) {
      const u = i * 6,
        v = s * (d / 2 + 0.1)
      block(m.rough, u - 2.7, height / 2, v, 0.54, height, 0.62)
      block(mullion, u, height * 0.56, v, 4.05, height * 0.6, 0.21)
      for (let j = 0; j < 9; j++)
        block(mullion, u, height * (0.29 + j * 0.066), v + s * 0.14, 4.12, 0.112, 0.13)
      block(m.cast, u, height * 0.25, v + s * 0.11, 4.4, 0.24, 0.43)
    }
    for (let j = -1; j <= 1; j++) {
      block(mullion, s * (w / 2 + 0.12), 4, j * 6, 0.28, 8, 4.8)
      for (let k = 1; k < 8; k++) block(m.iron, s * (w / 2 + 0.29), k, j * 6, 0.1, 0.084, 4.86)
    }
  }
}
// Drape paving over the actual grade instead of using a horizontal slab.
export function courtyards() {
  function walk(x: number, z: number, u: number, v: number, width: number, mat: Mat) {
    const length = Math.hypot(u - x, v - z),
      n = Math.ceil(length / 2)
    const dx = ((v - z) * width) / (2 * length),
      dz = ((x - u) * width) / (2 * length)
    const strip = new T.PlaneGeometry(width, length, 1, n)
    const p = strip.attributes.position
    for (let i = 0; i <= n; i++)
      for (const side of [-1, 1]) {
        const a = x + ((u - x) * i) / n + side * dx,
          b = z + ((v - z) * i) / n + side * dz
        p.setXYZ(i * 2 + (side + 1) / 2, a, level(a, b) + 0.067, b)
      }
    strip.computeVertexNormals()
    add(strip, mat)
  }
  walk(535, -692, 592, -648, 2.42, m.paving)
  walk(539, -650, 589, -697, 2.42, m.paving)
  walk(562, -696, 562, -646, 1.88, m.paving)
  for (let i = 0; i < 5; i++) walk(723 + i * 2, -696, 723 + i * 2, -673, 2, m.red)
  for (const [x, z] of [
    [536, -686],
    [585, -654],
    [580, -687],
    [725, -689],
    [730, -680],
  ])
    lamp(x, z)
}
