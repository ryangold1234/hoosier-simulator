import * as T from 'three/webgpu'
import { add, box, m, material, rail, type Mat, type Point } from './builder'
import { lettering } from './lettering'
import { level } from './site'

const ft = 0.3048,
  west = -Math.PI / 2,
  east = -west
const mullion = material(0x43525a, '', 0.38, 0.53),
  green = material(0x194439),
  crimson = material(0x86162b),
  wood = material(0x794022),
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

// The newer career center replaces the old classroom annex at BL451's north end.
export function prebys() {
  const x = 675,
    z = -754.05,
    w = 150 * ft,
    d = 144 * ft,
    y = 12.18,
    top = y + 10.65
  const print = lettering()
  // Leave the northwest corner open below the projecting second floor.
  box(m.stone, x + w / 2, y + 6.9, z + d / 2, w, 7.5, d)
  box(m.stone, x + (w + 5) / 2, y, z + d / 2, w - 5, 7, d)
  box(m.stone, x + 2.5, y, z + (d + 7) / 2, 5, 7, d - 7)
  box(m.cast, x + 2.5, y - 0.22, z + 3.5, 5, 0.44, 7)
  box(m.white, x + w / 2, top, z + d / 2, w + 0.65, 0.37, d + 0.65)
  for (const s of [-1, 1]) {
    box(wood, x + 4.91, y + 1.58, z + 3.5 + s * 0.83, 0.25, 3.16, 1.64)
    box(blue, x + 4.77, y + 1.95, z + 3.5 + s * 0.83, 0.05, 1.81, 1.15)
    box(m.brass, x + 4.72, y + 1.25, z + 3.5 + s * 0.17, 0.08, 0.69, 0.055)
    box(m.stone, x + 0.52, y + 1.58, z + 3.5 + s * 2.93, 0.8, 3.5, 0.83)
    box(lit, x + 0.075, y + 2.29, z + 3.5 + s * 2.93, 0.12, 0.63, 0.25)
  }
  for (let j = 0; j < 4; j++) box(m.cast, x - 0.26 - j * 0.43, y - 0.33 - 0.105 * j, z + 3.5, 0.6, 0.6, 6.99)
  // West-facing triangular glazed gable and diamond-pattern spandrels.
  const mid = z + 18.8
  const g = new T.Shape()
  g.moveTo(-11, 0)
  g.lineTo(0, 5.48)
  g.lineTo(11, 0)
  g.closePath()
  add(new T.ExtrudeGeometry(g, { depth: 13, bevelEnabled: false }).rotateY(west), m.stone, [
    x + 12.85,
    top,
    mid,
  ])
  add(new T.ShapeGeometry(g).rotateY(west), blue, [x - 0.19, top, mid])
  for (const s of [-1, 1])
    rail(m.white, [x - 0.28, top + 5.63, mid], [x - 0.28, top - 0.06, mid + s * 11.4], 0.23, 0.23, 4)
  box(blue, x - 0.12, y + 5.37, mid, 0.22, 10.5, 21.98)
  for (let j = -7; j <= 7; j++) {
    const h = 10.73 + 5.42 * (1 - Math.abs(j) / 7)
    box(j % 3 ? mullion : m.white, x - 0.31, y + h / 2, mid + (j * 11) / 7, 0.23, h, j % 3 ? 0.088 : 0.24)
  }
  for (const h of [1, 3.6, 5.1, 6.2, 8.94, 10.56]) box(mullion, x - 0.33, y + h, mid, 0.17, 0.12, 22)
  for (const start of [z + 1.3, z + 30.8]) {
    const count = start < mid ? 3 : 6
    for (let j = 0; j < count; j++) {
      const v = start + 2.12 * j
      box(mullion, x - 0.06, y + 7.12, v, 0.17, 6.35, 2.08)
      for (let row = 0; row < 3; row++)
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            const h = y + 5.04 + row * 2.08
            rail(m.stone, [x - 0.22, h + a * 1.02, v], [x - 0.22, h, v + b * 1.02], 0.099, 0.099, 4)
          }
    }
  }
  for (let side = 0; side < 2; side++)
    for (let i = 0; i < 10; i++) {
      const u = x + 2.3 + i * 4.56
      if (i === 0) continue
      for (const h of [2.85, 7.39]) {
        const a = side ? x + w + 0.03 : u,
          b = side ? z + 2.2 + i * 4.34 : z - 0.06
        box(blue, a, y + h, b, side ? 0.13 : 3.62, 2.85, side ? 3.49 : 0.13)
        for (const j of [-1, 0, 1])
          box(m.white, a + (side ? 0.1 : j * 1.17), y + h, b + (side ? j * 1.14 : -0.1), 0.103, 2.89, 0.103)
      }
      for (const j of [-1, 0, 1])
        for (const s of [-1, 1])
          rail(
            m.stone,
            [u + j - 0.48 * s, y + 9.1, z - 0.18],
            [u + j + 0.48 * s, y + 10.15, z - 0.18],
            0.08,
            0.08,
            4,
          )
    }
  const wallX = x - 3.7,
    wallZ = mid + 2,
    h = level(wallX, wallZ)
  box(m.stone, wallX, h + 0.46, wallZ, 0.66, 1.9, 14.3)
  box(m.white, wallX, h + 1.43, wallZ, 0.82, 0.14, 14.55)
  print(
    'CONRAD PREBYS CENTER',
    wallX - 0.34,
    h + 0.87,
    wallZ,
    11.7,
    0.69,
    west,
    '#d4cbb9',
    '#453d34',
    'bold 84px Georgia',
  )
  for (const a of [-753, -738, -717, -695, -675, -641, -620, -599]) lamp(666, a)
  for (const a of [-745, -712, -686, -635, -614]) lamp(646, a)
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

export function feeGarage() {
  const x = 587.5,
    z = -720.36,
    y = 11.5,
    w = 348 * ft,
    d = 127 * ft,
    print = lettering()
  box(m.cast, x, y - 1.72, z, w, 3.4, d)
  for (let i = 0; i < 6; i++) {
    const h = y + i * 3.12
    box(m.cast, x, h, z, w, 0.38, d)
    for (const s of [-1, 1]) {
      box(m.white, x, h + 0.54, z + (s * d) / 2, w, 1.01, 0.27)
      for (const u of i === 0 && s === 1 ? [-12.6, 12.6] : [0]) {
        box(m.cast, x + (s * w) / 2, h + 0.51, z + u, 0.26, 1.02, u === 0 ? d : 13.5)
      }
      for (let j = -6; j <= 6; j++) {
        if (i < 5) box(m.rough, x + j * 8.66, h + 1.56, z + s * 18.6, 0.78, 3.12, 0.88)
        if (i < 5 && j % 2 === 0) box(lit, x + j * 8.66, h + 2.85, z + s * 15, 2.4, 0.08, 0.18)
      }
      for (let j = -3; j <= 3; j++)
        if (i < 5 && !(s === 1 && i === 0 && j === 0))
          box(m.rough, x + s * 52.45, h + 1.56, z + j * 6.12, 0.74, 3.12, 0.72)
    }
  }
  for (const a of [x - 46, x + 45]) {
    box(m.stone, a, y + 8.3, z - 15, 7.1, 19, 7.9)
    box(m.white, a, y + 18, z - 15, 7.6, 0.27, 8.36)
    for (let i = 0; i < 6; i++) {
      box(i % 3 ? blue : lit, a, y + 1.64 + 3 * i, z - 19.03, 4.98, 2.2, 0.16)
      box(blue, a + 3.59, y + 1.64 + 3 * i, z - 15, 0.11, 2.26, 4.23)
    }
  }
  for (let j = -14; j <= 14; j++)
    for (const s of [-1, 1]) {
      box(m.white, x + j * 3, y + 15.81, z + s * 12, 0.08, 0.02, 5.5)
      if ((j + s) % 3) parked(x + j * 3 + 1.5, y + 15.82, z + s * 12, 15 + j + s)
    }
  box(m.iron, 640.76, y + 2.55, z, 0.25, 0.46, 10.9)
  print('CLEARANCE   •   WATCH HEIGHT', 640.91, y + 2.55, z, 8.4, 0.4, east, '#f9cb51', '#281c14')
  const sy = level(644, -731)
  box(m.stone, 644, sy + 0.17, -731, 0.79, 0.88, 6.17)
  box(crimson, 644, sy + 1.67, -731, 0.58, 2.16, 5.96)
  print('FEE LANE GARAGE', 644.31, sy + 2, -731, 5.5, 0.72, east)
  print('709 N FEE LANE', 644.31, sy + 1.18, -731, 3.9, 0.48, east)
}

export function utilities(chilled: boolean) {
  const [x, z, w, d] = chilled ? [314, -933, 232 * ft, 80 * ft] : [543, -792, 233 * ft, 148 * ft]
  const y = level(x, z),
    height = chilled ? 10.45 : 14.7
  const angle = chilled ? -0.02 : -0.218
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
      block(chilled ? mullion : blue, u, height * 0.56, v, 4.05, height * 0.6, 0.21)
      for (let j = 0; j < 9; j++)
        block(mullion, u, height * (0.29 + j * 0.066), v + s * 0.14, 4.12, 0.112, 0.13)
      block(m.cast, u, height * 0.25, v + s * 0.11, 4.4, 0.24, 0.43)
    }
    for (let j = -1; j <= 1; j++) {
      block(mullion, s * (w / 2 + 0.12), 4, j * 6, 0.28, 8, 4.8)
      for (let k = 1; k < 8; k++) block(m.iron, s * (w / 2 + 0.29), k, j * 6, 0.1, 0.084, 4.86)
    }
  }
  if (chilled) {
    for (let i = -3; i <= 3; i++) {
      block(m.cast, i * 9, 12, 0, 8, 3.6, 12)
      for (const v of [-2.8, 2.8]) {
        rail(m.iron, at(i * 9, 13.79, v), at(i * 9, 14.24, v), 2.42, 2.37, 24)
        for (let j = -4; j <= 4; j++)
          block(mullion, i * 9 + j * 0.45, 14.27, v, 0.09, 0.08, 2 * Math.sqrt(5.55 - (j * 0.45) ** 2))
      }
    }
  } else {
    for (const u of [-21, 0, 21]) {
      rail(m.brick, at(u, height, 0), at(u, 55, 0), 3.36, 2.11, 28)
      for (const h of [43, 51, 54.7]) {
        const r = 3.52 - (h - height) * 0.031
        rail(m.cast, at(u, h, 0), at(u, h + 0.53, 0), r, r, 28)
      }
      rail(m.iron, at(u, 55.15, 0), at(u, 55.26, 0), 1.84, 1.84, 28)
    }
    rail(m.rough, [591, y - 4, -789], [591, y + 24, -789], 8, 8, 36)
    rail(mullion, [591, y + 24, -789], [591, y + 26, -789], 8.1, 1.33, 36)
    for (const h of [3, 9, 15, 21]) rail(m.cast, [591, y + h, -789], [591, y + h + 0.24, -789], 8.08, 8.08, 32)
    box(m.brick, 583, y + 4, -787, 15, 9, 5)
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
