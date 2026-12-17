// Hodge Hall interior, built only when the player walks in (main.ts loads this
// module on demand). Rooms follow the stops of Kelley's accessible virtual
// tour, in order: https://kelley.iu.edu/undergraduate/admissions/virtual-tour/accessible-virtual-tour.html
//
// Everything here is modelled by hand. Kelley's 3D scan was used only as a
// reference for what is on each floor; no part of it is imported. The Commons
// follows public photos of the atrium (limestone wall of tall windows on the
// Tenth Street side, coffered oak ceiling, lantern pendants, raised oak-paneled
// platform with iron rails, lounge chairs below it, terrazzo floor). The plan
// behind it, room sizes and the stair are estimates.
//
// The Aron Investment Center sits on the third floor, as the tour says, in the
// paneled box with windows over the Commons. Ryan remembers it as the room
// above the entrance; both fit this spot. Unconfirmed until his January photos.
//
// Local frame: you enter from the Fee Lane portico facing -z (east). +x is
// south toward Tenth Street, -x is north. The Fee Lane bridge leaves the second
// floor toward +z (west). Floor levels: Commons 0, then 1.2, 5.6 and 10.
import * as T from 'three/webgpu'
import { RoomKit, finish, glowing, paint, pattern, rug, seeded, wood } from './campusFurniture'
import { led } from './kelleyTicker'
import { hodgeGuide } from './hodgeTour'

const pi = Math.PI
export const L = [0, 1.2, 5.6, 10] as const
const slab = 0.36

type Zone = { x0: number; x1: number; z0: number; z1: number; y: (x: number, z: number) => number }
type Block = { x0: number; x1: number; z0: number; z1: number; y: number }

export function hodgeHall() {
  const k = new RoomKit('Hodge Hall', true)
  k.scene.background = new T.Color(0x1a1612)
  const random = seeded(1309)
  const zones: Zone[] = []
  const blocks: Block[] = []
  const flat = (x0: number, x1: number, z0: number, z1: number, h: number) =>
    zones.push({ x0, x1, z0, z1, y: () => h })
  // Walkable floor inside walls, kept 0.35 m clear of each wall face.
  const room = (x0: number, x1: number, z0: number, z1: number, h: number) =>
    flat(x0 + 0.35, x1 - 0.35, z0 + 0.35, z1 - 0.35, h)
  // A ramp rising along z from (za, ha) to (zb, hb).
  const ramp = (x0: number, x1: number, za: number, ha: number, zb: number, hb: number) =>
    zones.push({
      x0,
      x1,
      z0: Math.min(za, zb),
      z1: Math.max(za, zb),
      y: (_, z) => ha + ((z - za) / (zb - za)) * (hb - ha),
    })
  const block = (x: number, z: number, w: number, d: number, h: number, clear = 0.25) =>
    blocks.push({ x0: x - w / 2 - clear, x1: x + w / 2 + clear, z0: z - d / 2 - clear, z1: z + d / 2 + clear, y: h })

  // ---------- Materials ----------
  const terrazzo = pattern(
    paint(512, 512, (c, w, h) => {
      c.fillStyle = '#c9c5bd'
      c.fillRect(0, 0, w, h)
      const chips = ['#8a8379', '#5d5b58', '#f6f1e6', '#a9a39a', '#d9d2c4']
      for (let i = 0; i < 26000; i++) {
        c.fillStyle = chips[Math.floor(random() * chips.length)]
        const r = 0.4 + random() ** 3 * 2
        c.fillRect(random() * w, random() * h, r, r)
      }
    }),
    8,
    8,
    0xffffff,
    0.32,
  )
  const darkTerrazzo = pattern(
    paint(256, 256, (c, w, h) => {
      c.fillStyle = '#4d4a47'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 9000; i++) {
        c.fillStyle = random() > 0.5 ? '#77716a' : '#2f2d2c'
        c.fillRect(random() * w, random() * h, 1.2, 1.2)
      }
    }),
    6,
    6,
    0xffffff,
    0.3,
  )
  const navyTerrazzo = finish(0x2b3448, 0.35, 0.05)
  const oak = wood(0xb98252, 8, 0.42, 3, 1)
  const oakDark = wood(0x8f5a34, 6, 0.45, 2, 1)
  const stone = finish(0xe8dfcb, 0.86)
  const plaster = finish(0xf0ede6, 0.92)
  const tile = finish(0xf3f2ee, 0.96)
  const iron = finish(0x2b2826, 0.48, 0.45)
  const steel = finish(0xb8b9b6, 0.3, 0.6)
  const leather = finish(0x6e6862, 0.82)
  const lattice = finish(0x6d655c, 0.8)
  const crimsonFabric = finish(0x8d2333, 0.75)
  const kelleyRed = finish(0x990000, 0.6)
  const carpet = rug(0x6a6e76, 10, 10)
  const carpetWarm = rug(0x8b7a6b, 8, 8)
  const mosaic = finish(0x3c4553, 0.5, 0.2)
  const glass = new T.MeshStandardMaterial({
    color: 0xcfe3ee,
    roughness: 0.05,
    metalness: 0.1,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const lantern = glowing(0xfff2d6, 1.6)
  const strip = glowing(0xfffaf0, 1.4)
  const monitorGlow = glowing(0x6f9ccf, 1)
  const hammock = finish(0xd96c4e, 0.9)
  const shell = finish(0xf2efe8, 0.6)

  // ---------- Building helpers ----------
  const wallX = (x: number, z0: number, z1: number, y0: number, y1: number, m: T.Material | number = plaster, t = 0.2) =>
    k.box(m, x, (y0 + y1) / 2, (z0 + z1) / 2, t, y1 - y0, z1 - z0)
  const wallZ = (z: number, x0: number, x1: number, y0: number, y1: number, m: T.Material | number = plaster, t = 0.2) =>
    k.box(m, (x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, t)
  // A wall along x at z with door openings [a, b] (2.3 m high doors).
  function partition(z: number, x0: number, x1: number, y0: number, y1: number, doors: [number, number][], m: T.Material | number = plaster, glassDoor = false) {
    let at = x0
    for (const [a, b] of doors.sort((p, q) => p[0] - q[0])) {
      if (a > at) wallZ(z, at, a, y0, y1, m)
      wallZ(z, a, b, y0 + 2.3, y1, m)
      for (const e of [a, b]) k.box(oakDark, e, y0 + 1.15, z, 0.12, 2.3, 0.26)
      if (glassDoor) k.box(glass, (a + b) / 2, y0 + 1.15, z, b - a, 2.3, 0.03)
      at = b
    }
    if (x1 > at) wallZ(z, at, x1, y0, y1, m)
  }
  const floor = (x0: number, x1: number, z0: number, z1: number, h: number, m: T.Material | number = terrazzo) =>
    k.box(m, (x0 + x1) / 2, h - slab / 2, (z0 + z1) / 2, x1 - x0, slab, z1 - z0)
  const ceiling = (x0: number, x1: number, z0: number, z1: number, h: number, lights = true) => {
    k.box(tile, (x0 + x1) / 2, h + 0.05, (z0 + z1) / 2, x1 - x0, 0.1, z1 - z0)
    if (!lights) return
    for (let x = x0 + 2; x < x1 - 1; x += 3.2)
      for (let z = z0 + 1.6; z < z1 - 0.8; z += 3.2) k.box(strip, x, h - 0.01, z, 1.2, 0.02, 0.16)
  }
  const sign = (s: string, x: number, y: number, z: number, w: number, yaw = 0, bg = '#2b2623', fg = '#f6efe1') =>
    k.label(s, x, y, z, w, 0.32, yaw, bg, fg, 'bold 70px Georgia')
  const plaque = (s: string, x: number, y: number, z: number, yaw = 0) =>
    k.label(s, x, y, z, Math.min(2.2, Math.max(0.9, s.length * 0.075)), 0.24, yaw, '#1d1b1a', '#f4f1ea', '600 60px Arial')

  // ---------- Furniture ----------
  function lounge(x: number, z: number, yaw: number, h = 0) {
    k.box(leather, x, h + 0.24, z, 0.86, 0.44, 0.82, 0.05, yaw)
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    k.box(leather, x + s * 0.36, h + 0.62, z + c * 0.36, 0.86, 0.66, 0.16, 0.05, yaw)
    for (const side of [-1, 1]) k.box(leather, x + c * side * 0.4, h + 0.42, z - s * side * 0.4, 0.12, 0.38, 0.8, 0.04, yaw)
    for (const [a, b] of [[-0.35, -0.33], [0.35, -0.33], [-0.35, 0.33], [0.35, 0.33]])
      k.box(iron, x + c * a + s * b, h + 0.04, z - s * a + c * b, 0.05, 0.08, 0.05)
    block(x, z, 0.8, 0.8, h)
  }
  function chair(x: number, z: number, yaw: number, h: number, m: T.Material = crimsonFabric) {
    k.box(m, x, h + 0.46, z, 0.46, 0.08, 0.46, 0.02, yaw)
    k.box(m, x + Math.sin(yaw) * 0.22, h + 0.78, z + Math.cos(yaw) * 0.22, 0.46, 0.56, 0.06, 0.02, yaw)
    for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) k.box(steel, x + a, h + 0.21, z + b, 0.03, 0.42, 0.03)
  }
  function table(x: number, z: number, w: number, d: number, h: number, top: T.Material | number = oak, height = 0.74) {
    k.box(top, x, h + height, z, w, 0.05, d)
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(steel, x + a * (w / 2 - 0.08), h + height / 2, z + b * (d / 2 - 0.08), 0.05, height, 0.05)
    block(x, z, w, d, h, 0.18)
  }
  function studyTable(x: number, z: number, h: number, seats = 3) {
    table(x, z, seats * 0.8, 1.6, h)
    for (let i = 0; i < seats; i++) {
      const u = x + (i - (seats - 1) / 2) * 0.8
      chair(u, z - 1.05, pi, h)
      chair(u, z + 1.05, 0, h)
      const v = z + (i % 2 ? 0.35 : -0.35)
      k.box(0x2d2f33, u, h + 0.78, v, 0.34, 0.02, 0.24)
      k.box(0x2d2f33, u, h + 0.9, v + (i % 2 ? 0.12 : -0.12), 0.34, 0.22, 0.015)
    }
    block(x, z, seats * 0.8, 2.6, h, 0.1)
  }
  function screen(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
    return new T.MeshBasicMaterial({ map: paint(Math.round(256 * Math.min(4, w / h)), 256, draw) })
  }
  const bloomberg = screen(1.6, 1, (c, w, h) => {
    c.fillStyle = '#05070a'
    c.fillRect(0, 0, w, h)
    c.font = 'bold 15px monospace'
    for (let i = 0; i < 15; i++) {
      c.fillStyle = i === 0 ? '#ffa028' : i % 3 ? '#f4f4f4' : '#ffa028'
      c.fillText(['EQUITY', 'LLY US', 'CMI US', 'SPX', 'UST 10Y', 'CL1', 'EURUSD', 'AAPL US', 'JPM US', 'GS US', 'MSFT US', 'NVDA US', 'XOM US', 'DJIA', 'GOLD'][i], 8, 18 + i * 16)
      c.fillStyle = random() > 0.45 ? '#33d17a' : '#ff5252'
      c.fillText((random() * 400 + 20).toFixed(2), 150, 18 + i * 16)
    }
    c.strokeStyle = '#ffa028'
    c.beginPath()
    for (let i = 0; i < 40; i++) c.lineTo(250 + i * 3, 160 - 60 * Math.sin(i / 6) - 20 * random())
    c.stroke()
  })
  function terminal(x: number, z: number, h: number, face: number) {
    // face = +1 when the screens face +z.
    table(x, z, 1.5, 0.75, h, 0xe7e2d8)
    for (const s of [-0.36, 0.36]) {
      k.box(iron, x + s, h + 1.06, z - face * 0.18, 0.62, 0.4, 0.04)
      k.flat(bloomberg, x + s, h + 1.06, z - face * 0.155, 0.58, 0.36, face > 0 ? 0 : pi)
      k.box(iron, x + s, h + 0.82, z - face * 0.2, 0.05, 0.14, 0.05)
    }
    k.box(iron, x, h + 0.78, z + face * 0.1, 0.5, 0.02, 0.16)
    chair(x, z + face * 0.75, face > 0 ? 0 : pi, h, leather)
  }
  function shelf(x: number, z: number, w: number, h: number, yaw = 0, rows = 5) {
    k.box(oakDark, x, h + 1.1, z, w, 2.2, 0.4, 0, yaw)
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < w / 0.3; i++) {
        const u = -w / 2 + 0.15 + i * 0.3
        const tone = [0x7b2a2a, 0x2e4a6b, 0xd8ccb0, 0x3f5a3d, 0x5d4a3a][Math.floor(random() * 5)]
        k.box(tone, x + c * u + s * 0.04, h + 0.3 + r * 0.42, z - s * u + c * 0.04, 0.26, 0.3 + random() * 0.06, 0.3, 0, yaw)
      }
    block(x, z, Math.abs(c) * w + Math.abs(s) * 0.4, Math.abs(s) * w + Math.abs(c) * 0.4, h)
  }
  function plant(x: number, z: number, h: number) {
    k.box(0x3b3a38, x, h + 0.3, z, 0.5, 0.6, 0.5)
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 2 * pi
      k.box(0x3f6b37, x + Math.cos(a) * 0.2, h + 0.95, z + Math.sin(a) * 0.2, 0.08, 0.8, 0.3, 0, a, 0.3)
    }
    block(x, z, 0.5, 0.5, h)
  }
  function officeDoor(x: number, z: number, h: number, face: number, label: string) {
    // A closed office door in a wall at z, facing +z (face 1) or -z.
    k.box(oakDark, x, h + 1.12, z + face * 0.11, 0.95, 2.22, 0.04)
    k.box(steel, x + 0.35, h + 1.05, z + face * 0.15, 0.03, 0.03, 0.08)
    plaque(label, x + 0.85, h + 1.55, z + face * 0.115, face > 0 ? 0 : pi)
  }
  function lanternPendant(x: number, y: number, z: number, scale = 1) {
    k.bar(steel, [x, y + 3.2 * scale, z], [x, y + 0.6 * scale, z], 0.015)
    const r = 0.7 * scale
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      k.bar(steel, [x, y + 0.6 * scale, z], [x + a * r, y, z + b * r], 0.012)
      k.box(steel, x + a * r, y - 0.32 * scale, z + b * r, 0.26 * scale, 0.78 * scale, 0.26 * scale)
      k.box(lantern, x + a * r, y - 0.32 * scale, z + b * r, 0.22 * scale, 0.68 * scale, 0.27 * scale)
    }
    k.box(steel, x, y, z, 2 * r, 0.04, 0.04)
    k.box(steel, x, y, z, 0.04, 0.04, 2 * r)
  }
  function railing(a: [number, number], b: [number, number], h: number, wooden = true) {
    const [x0, z0] = a,
      [x1, z1] = b
    const len = Math.hypot(x1 - x0, z1 - z0),
      yaw = Math.atan2(x1 - x0, z1 - z0) - pi / 2
    const mx = (x0 + x1) / 2,
      mz = (z0 + z1) / 2
    k.box(wooden ? oak : steel, mx, h + 1.02, mz, len, 0.08, 0.16, 0, yaw)
    k.box(iron, mx, h + 0.96, mz, len, 0.04, 0.05, 0, yaw)
    k.box(iron, mx, h + 0.12, mz, len, 0.04, 0.05, 0, yaw)
    const n = Math.max(2, Math.round(len / 0.16))
    for (let i = 0; i <= n; i++) {
      const t = i / n
      k.box(iron, x0 + (x1 - x0) * t, h + 0.54, z0 + (z1 - z0) * t, 0.022, 0.84, 0.022)
    }
    // Motif band near the top, after the Commons rail.
    for (let i = 0; i < n / 5; i++) {
      const t = (i * 5 + 2.5) / n
      k.box(iron, x0 + (x1 - x0) * t, h + 0.84, z0 + (z1 - z0) * t, 0.3, 0.02, 0.022, 0, yaw + pi / 4)
    }
  }

  // ---------- Outside backdrops (painted here, no photos) ----------
  function backdrop(kind: 'tenth' | 'arboretum') {
    return new T.MeshBasicMaterial({
      map: paint(1024, 512, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, '#8fb8db')
        g.addColorStop(0.55, '#cfe0ea')
        g.addColorStop(1, '#e9e6dc')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        const ground = kind === 'tenth' ? 0.78 : 0.7
        if (kind === 'arboretum') {
          // Metz Carillon over the Arboretum canopy.
          c.fillStyle = '#d8d0bd'
          c.fillRect(w * 0.6, h * 0.16, 46, h * 0.5)
          c.fillStyle = '#cbc2ae'
          c.fillRect(w * 0.6 - 6, h * 0.16, 58, 16)
          c.fillStyle = '#6b6457'
          for (let i = 0; i < 4; i++) c.fillRect(w * 0.6 + 6 + i * 10, h * 0.22, 5, 60)
        }
        for (let i = 0; i < 70; i++) {
          const x = random() * w,
            r = 30 + random() * 60
          c.fillStyle = ['#4d6b38', '#5f7d42', '#3e5a2f', '#6f8a4b'][i % 4]
          c.beginPath()
          c.arc(x, h * ground - r * 0.4 - random() * 40, r, 0, 2 * pi)
          c.fill()
        }
        c.fillStyle = kind === 'tenth' ? '#6d6b68' : '#6c7a52'
        c.fillRect(0, h * ground, w, h)
        if (kind === 'tenth') {
          c.fillStyle = '#d9d4c8'
          c.fillRect(0, h * ground, w, 18)
          c.fillStyle = '#2f6b55'
          for (const x of [0.2, 0.55, 0.88]) {
            c.fillRect(w * x, h * 0.42, 7, h * 0.4)
            c.fillRect(w * x - 7, h * 0.4, 21, 22)
          }
        }
      }),
    })
  }

  // =========================================================
  // Commons (level 0), atrium up to the coffered ceiling.
  // =========================================================
  const top = 14
  floor(-10, 10, -15, 3, 0)
  // Light terrazzo field with the darker border, as in the photos.
  k.box(darkTerrazzo, 0, 0.005, -8.2, 19.6, 0.01, 0.5)
  k.box(darkTerrazzo, 0, 0.005, -1.4, 19.6, 0.01, 0.5)
  k.box(carpetWarm, 1.5, 0.012, -11.6, 9, 0.01, 4.2)
  flat(-9.65, 9.65, -12.9, 0, 0)
  flat(-6.6, 9.65, -14.65, -12.9, 0)
  // Vestibule and doors (behind the player on entry).
  floor(-2.6, 2.6, 0, 3.2, 0)
  flat(-2.2, 2.2, 0, 2.2, 0)
  for (const s of [-1, 1]) wallX(s * 2.6, 0, 3.2, 0, 3.4, stone)
  k.box(stone, 0, 3.9, 3.2, 5.4, 1.2, 0.3)
  k.box(iron, 0, 1.4, 3.1, 4.6, 2.8, 0.1)
  k.box(glass, 0, 1.4, 3.05, 4.4, 2.6, 0.05)
  for (const u of [-1.1, 0, 1.1]) k.box(steel, u, 1.4, 3.0, 0.06, 2.7, 0.08)
  k.box(oakDark, 0, 3.3, 0.05, 5.2, 0.3, 0.3)
  plaque('Fee Lane entrance · Godfrey across the street', 0, 2.95, 0.22)
  // Front wall (z = 0) above the vestibule: limestone with tall lights.
  wallZ(0, -10, -2.6, 0, top, stone, 0.5)
  wallZ(0, 2.6, 10, 0, top, stone, 0.5)
  wallZ(0, -2.6, 2.6, 3.4, top, stone, 0.5)
  const tenth = backdrop('tenth')
  k.flat(tenth, 0, 7, 12, 40, 20, pi)
  const daylit = glowing(0xc9dbe6, 1.05)
  for (const u of [-6.5, 6.5]) {
    k.box(daylit, u, 8, -0.27, 2.2, 8, 0.02)
    for (const v of [-0.55, 0.55]) k.box(stone, u + v, 8, -0.3, 0.07, 8, 0.06)
    for (let y = 5; y < 12; y += 1.4) k.box(stone, u, y, -0.3, 2.2, 0.06, 0.06)
    k.box(stone, u, 3.95, -0.32, 2.6, 0.2, 0.3)
  }
  // Tenth Street wall (x = 10): piers and tall mullioned windows, two tiers.
  const winZ = [-9.5, -6.3, -3.1]
  wallX(10, -15, -11, 0, top, stone, 0.5)
  wallX(10, -11, 0, 0, 0.9, oakDark, 0.5)
  k.box(oak, 9.6, 0.95, -5.5, 0.5, 0.08, 11)
  k.flat(tenth, 22, 6, -1, 22, 18, -pi / 2)
  wallX(10, -1.6, 0, 0, top, stone, 0.5)
  for (let i = 0; i < 4; i++) {
    const z = -11 + i * 3.2 + (i === 3 ? -0.2 : 0)
    k.box(stone, 10, top / 2, z, 0.9, top, 0.7)
    k.box(mosaic, 9.52, 6.8, z, 0.04, 3.6, 0.36)
    k.box(strip, 9.49, 6.8, z, 0.02, 2.6, 0.08)
  }
  for (const z of winZ) {
    for (const [lo, hi] of [[0.9, 6.4], [7.4, 12.6]]) {
      k.box(glass, 10.1, (lo + hi) / 2, z, 0.04, hi - lo, 2.4)
      for (const u of [-0.8, 0, 0.8]) k.box(stone, 10, (lo + hi) / 2, z + u, 0.2, hi - lo, 0.07)
      for (let y = lo + 1.2; y < hi; y += 1.2) k.box(stone, 10, y, z, 0.2, 0.06, 2.4)
    }
    k.box(stone, 10, 6.9, z, 0.6, 1, 2.5)
    k.box(stone, 10, 13.3, z, 0.6, 1.4, 2.5)
  }
  // North wall of the Commons (x = -10): oak wainscot, then oak paneling and
  // interior windows on the upper floors.
  wallX(-10, -15, 0, 0, top, oak, 0.3)
  for (const y of [7.2, 11.6]) for (const z of [-12, -8, -4]) {
    k.box(glass, -9.84, y, z, 0.03, 1.6, 2.6)
    k.box(oakDark, -9.82, y - 0.85, z, 0.12, 0.1, 2.8)
  }
  k.box(oakDark, -9.8, 5.3, -7.5, 0.3, 0.5, 15)
  k.box(oakDark, -9.8, 9.7, -7.5, 0.3, 0.5, 15)
  // Coffered oak ceiling with deep beams.
  k.box(oak, 0, top + 0.1, -10, 20, 0.2, 20)
  for (let x = -10; x <= 10; x += 2.5) k.box(oakDark, x, top - 0.25, -10, 0.3, 0.5, 20)
  for (let z = -20; z <= 0; z += 2.5) k.box(oakDark, 0, top - 0.25, z, 20, 0.5, 0.3)
  for (let x = -8.75; x < 10; x += 5) for (let z = -13.75; z < 0; z += 5) k.box(strip, x, top - 0.02, z, 0.14, 0.02, 0.14)
  lanternPendant(0, 8.2, -7.5, 1.1)
  lanternPendant(5.5, 9.4, -3.5)
  lanternPendant(-4.5, 9.4, -11)
  // Raised platform at level 1.2, oak paneled front with iron rail.
  floor(-10, 10, -24, -15, L[1])
  k.box(oak, 1.5, 0.6, -15.1, 17, 1.2, 0.3)
  for (let x = -6.2; x < 10; x += 1.6) k.box(oakDark, x, 0.6, -14.93, 0.06, 1, 0.04)
  railing([-6.6, -15.15], [9.8, -15.15], L[1])
  k.box(oak, -6.6, 1.9, -15.15, 0.4, 3.8, 0.4)
  k.label('KELLEY SCHOOL OF BUSINESS · HODGE HALL UNDERGRADUATE CENTER', 2.2, 1.95, -14.88, 8.4, 0.62, 0, '#86101f', '#fff8ee', 'bold 64px Georgia')
  // Stair up from the Commons to the platform, oak cheek wall on the left.
  const flightTop = -15,
    flightFoot = -12.9
  for (let i = 0; i < 7; i++) {
    const h = ((i + 1) * L[1]) / 7,
      z = flightFoot - (i + 0.5) * 0.3
    k.box(darkTerrazzo, -8.1, h / 2, z, 2.8, h, 0.3)
  }
  ramp(-9.4, -6.8, flightFoot, 0, flightTop, L[1])
  flat(-9.4, -6.8, flightTop - 0.45, flightTop + 0.05, L[1])
  k.box(oak, -9.6, 0.9, -14, 0.3, 1.8, 2.4)
  railing([-6.65, -12.9], [-6.65, -15], 0, false)
  // Lounge groups in front of the platform, café tables by the windows.
  for (const [x, z, a] of [
    [-3, -13.6, pi], [-1.9, -13.6, pi], [0.6, -13.6, pi], [1.7, -13.6, pi],
    [-2.4, -10.4, 0], [-0.9, -10.4, 0], [3.8, -10.4, 0], [5.3, -10.4, 0],
    [4.2, -13.6, pi], [5.3, -13.6, pi],
  ] as const)
    lounge(x, z, a)
  for (const x of [-0.6, 4.6]) table(x, -12, 1.1, 0.7, 0, 0x8a8478, 0.42)
  k.box(0xfffaf0, 0.2, 1.4, -12.4, 0.36, 0.3, 0.36)
  k.box(steel, 0.2, 0.7, -12.4, 0.03, 1.4, 0.03)
  for (const z of [-7.5, -3.2]) {
    table(7.6, z, 1.2, 1.2, 0, 0xd9d2c2)
    chair(7.6, z - 0.9, pi, 0)
    chair(7.6, z + 0.9, 0, 0)
    chair(8.6, z, pi / 2, 0)
  }
  for (const z of [-6, -2]) {
    table(-5.5, z, 2.6, 1.1, 0, oak)
    for (const u of [-0.8, 0.8]) {
      chair(-5.5 + u, z - 0.85, pi, 0)
      chair(-5.5 + u, z + 0.85, 0, 0)
    }
  }
  plant(8.8, -13.8, 0)
  plant(-8.9, -1, 0)
  k.point(0, 9, -7, 60, 26, 0xfff1d8)
  k.point(0, 4, -3, 25, 14, 0xffe8c8)

  // =========================================================
  // Level 1 (1.2): platform hall and spine corridor.
  // =========================================================
  const h1 = L[1],
    ceil1 = h1 + 3.9
  room(-10, 10, -24, -15, h1)
  floor(-36, -10, -24, -20, h1)
  floor(10, 30, -24, -20, h1)
  flat(-35.65, 29.65, -23.65, -20.35, h1)
  ceiling(-36, 30, -24, -20, ceil1)
  wallZ(-24, -10, 10, h1, L[2], plaster) // north wall behind the video board
  // Interactive Video Board: an LED wall with rotating Kelley slides.
  const boardCanvas = document.createElement('canvas')
  boardCanvas.width = 1024
  boardCanvas.height = 320
  const boardMap = new T.CanvasTexture(boardCanvas)
  boardMap.colorSpace = T.SRGBColorSpace
  const slides = [
    ['Welcome to Hodge Hall', 'Kelley School of Business · Undergraduate Center'],
    ['Prebys Career Services', 'Resume reviews and coaching · 2nd floor'],
    ['K-Cove', 'Peer help for the required technology courses'],
    ['Balance Room', 'Hammocks, yoga mats and quiet chairs · 1st floor'],
    ['Weather and alerts', 'Safety notices show here when needed'],
    ['Kelley Guides', 'Walk the tour with N · Back with B'],
  ]
  let slide = -1
  function drawSlide(i: number) {
    const c = boardCanvas.getContext('2d')!
    const g = c.createLinearGradient(0, 0, 1024, 320)
    g.addColorStop(0, '#8b0d1c')
    g.addColorStop(1, '#4a0610')
    c.fillStyle = g
    c.fillRect(0, 0, 1024, 320)
    c.fillStyle = '#ffffff14'
    for (let x = 0; x < 1024; x += 6) c.fillRect(x, 0, 1, 320)
    c.fillStyle = '#fff'
    c.font = 'bold 76px Georgia'
    c.fillText(slides[i][0], 60, 150)
    c.font = '36px Arial'
    c.fillStyle = '#f3d9c9'
    c.fillText(slides[i][1], 62, 220)
    c.font = 'bold 30px Arial'
    c.fillStyle = '#fff'
    c.fillText('KELLEY', 870, 290)
    boardMap.needsUpdate = true
  }
  const board = new T.MeshBasicMaterial({ map: boardMap })
  k.box(iron, -2, h1 + 2.2, -23.85, 9.4, 2.9, 0.12)
  k.flat(board, -2, h1 + 2.2, -23.76, 9.2, 2.8)
  plaque('Kelley Interactive Board', -2, h1 + 0.6, -23.77)
  // Wood beams over the platform, under the second floor gallery.
  for (const x of [-9.85, 9.85]) k.box(oakDark, x, ceil1 - 0.3, -19.9, 0.3, 0.6, 0.3)
  k.box(oakDark, 0, ceil1 - 0.25, -20, 20, 0.5, 0.4)

  // South side rooms at level 1 (z -20 to -12).
  wallX(-10, -20, -15, h1, top, oak)
  wallX(10, -20, -15, h1, top, stone, 0.5)
  wallZ(-20, 10, 12, h1, top)
  // K-Cove
  {
    const x0 = -22,
      x1 = -12
    floor(x0, x1, -20, -12, h1, carpet)
    room(x0, x1, -20, -12, h1)
    flat(-18, -16, -20.4, -19.6, h1)
    partition(-20, -36, -10, h1, ceil1, [[-18, -16], [-30, -28]], plaster, true)
    wallX(x0, -20, -12, h1, ceil1)
    wallX(x1, -20, -12, h1, ceil1)
    wallZ(-12, -36, -10, h1, ceil1)
    ceiling(x0, x1, -20, -12, ceil1)
    k.box(kelleyRed, (x0 + x1) / 2, h1 + 2.6, -12.15, 9.8, 1, 0.06)
    k.label('K-COVE', (x0 + x1) / 2, h1 + 2.6, -12.2, 3, 0.7, pi, '#990000', '#ffffff', 'bold 90px Arial')
    sign('K-Cove · Technology help', -17, h1 + 2.55, -20.13, 3.2, pi)
    // Peer help desk and computer benches.
    table(-17, -13.2, 3.6, 0.8, h1, 0xe6e1d6, 0.95)
    for (const u of [-18.2, -17, -15.8]) chair(u, -14.2, pi, h1, leather)
    for (const z of [-18.6, -16.2]) {
      table(-20.6, z, 0.8, 2.2, h1, 0xe6e1d6)
      table(-13.4, z, 0.8, 2.2, h1, 0xe6e1d6)
      for (const dz of [-0.55, 0.55]) {
        for (const [x, f] of [[-20.75, 1], [-13.25, -1]] as const) {
          k.box(iron, x - f * 0.25, h1 + 1.0, z + dz, 0.04, 0.34, 0.5)
          k.box(monitorGlow, x - f * 0.22, h1 + 1.0, z + dz, 0.01, 0.3, 0.46)
          chair(x + f * 0.7, z + dz, f > 0 ? -pi / 2 : pi / 2, h1)
        }
      }
    }
  }
  // Balance Room: hammocks, yoga mats, sound-canceling chairs.
  {
    const x0 = -34,
      x1 = -24
    floor(x0, x1, -20, -12, h1, carpetWarm)
    room(x0, x1, -20, -12, h1)
    flat(-30, -28, -20.4, -19.6, h1)
    wallX(x0, -20, -12, h1, ceil1)
    wallX(x1, -20, -12, h1, ceil1)
    ceiling(x0, x1, -20, -12, ceil1, false)
    k.box(glowing(0xffe2b8, 0.9), -29, ceil1 - 0.02, -16, 6, 0.02, 4)
    sign('Balance Room', -29, h1 + 2.55, -20.13, 2.4, pi, '#4c6b5d')
    k.box(0xa8c4b5, -29, h1 + 1.9, -12.12, 9.6, 3.6, 0.04)
    k.label('BREATHE · REST · RESET', -29, h1 + 2.3, -12.16, 5, 0.5, pi, '#a8c4b5', '#2f4a3f', 'bold 60px Georgia')
    for (const x of [-32, -29.6]) {
      // Hammock on a steel stand.
      for (const s of [-1, 1]) k.bar(steel, [x + s * 1.1, h1, -13.6], [x, h1 + 1.5, -13.6], 0.03)
      k.box(hammock, x, h1 + 0.75, -13.6, 2, 0.08, 0.8, 0.03, 0, 0, 0)
      k.bar(hammock, [x - 1, h1 + 1.3, -13.6], [x - 0.6, h1 + 0.8, -13.6], 0.02)
      k.bar(hammock, [x + 1, h1 + 1.3, -13.6], [x + 0.6, h1 + 0.8, -13.6], 0.02)
      block(x, -13.6, 2.4, 1, h1)
    }
    for (const x of [-33, -31.8, -30.6]) k.box([0x6c8fb3, 0x9b7cb6, 0x7fb08d][Math.round(x) % 3 ? 1 : 0], x, h1 + 0.01, -17.5, 0.7, 0.02, 1.8)
    for (const z of [-17.2, -15.3]) {
      // Egg-shaped sound-canceling chairs.
      const g = new T.SphereGeometry(0.75, 16, 12, 0, 2 * pi, 0, pi * 0.72)
      k.add(g, shell, -25.3, h1 + 0.95, z, -pi / 2, 0, 0)
      k.box(0x6a8d7c, -25.3, h1 + 0.45, z, 0.9, 0.12, 0.9)
      block(-25.3, z, 1.5, 1.5, h1, 0.05)
    }
  }
  // Café (open counter on the spine).
  {
    const x0 = 19,
      x1 = 30
    floor(x0, x1, -20, -12, h1)
    room(x0, x1, -21, -12, h1)
    wallX(x0, -20, -12, h1, ceil1)
    wallX(x1, -24, -12, h1, ceil1)
    wallZ(-12, x0, x1, h1, ceil1, oakDark)
    ceiling(x0, x1, -20, -12, ceil1)
    k.box(oakDark, 24.5, ceil1 - 0.2, -20, 11, 0.4, 0.3)
    k.label('CAFÉ', 24.5, ceil1 - 0.2, -20.17, 2, 0.34, pi, '#3b2a20', '#f7e7cf', 'bold 80px Georgia')
    // Counter, pastry case, espresso machines and menu boards.
    k.box(oakDark, 25.5, h1 + 0.5, -14.6, 7, 1, 0.8)
    k.box(0x2d2a27, 25.5, h1 + 1.03, -14.6, 7.1, 0.06, 0.9)
    k.box(glass, 23.4, h1 + 1.35, -14.6, 2, 0.6, 0.8)
    for (let i = 0; i < 8; i++) k.box([0xc98c4a, 0xe6c590, 0x8b5a2b][i % 3], 22.6 + (i % 4) * 0.5, h1 + 1.12 + Math.floor(i / 4) * 0.28, -14.6, 0.32, 0.1, 0.3)
    for (const x of [26.2, 27.6]) {
      k.box(steel, x, h1 + 1.3, -14.4, 0.7, 0.5, 0.5)
      k.box(iron, x, h1 + 1.57, -14.4, 0.72, 0.06, 0.52)
    }
    k.box(iron, 25.5, h1 + 2.6, -12.3, 7, 0.6, 0.3)
    for (const [i, s] of ['Coffee · Espresso', 'Sandwiches · Salads', 'Snacks · Drinks'].entries())
      k.label(s, 23.2 + i * 2.3, h1 + 2.6, -12.47, 2.1, 0.4, pi, '#1e1c1a', '#f3e9d6', '600 54px Arial')
    block(25.5, -14.6, 7, 0.8, h1)
    k.box(0xe9e4da, 29.4, h1 + 1, -16, 0.9, 2, 1.8)
    k.box(glowing(0xdceaf2, 0.9), 28.96, h1 + 1.1, -16, 0.02, 1.6, 1.6)
    block(29.4, -16, 0.9, 1.8, h1)
    for (const [x, z] of [[21, -17.5], [23.5, -18], [21, -15]] as const) {
      table(x, z, 0.8, 0.8, h1, 0xe9e4da)
      chair(x - 0.7, z, -pi / 2, h1)
      chair(x + 0.7, z, pi / 2, h1)
    }
    k.point(25, h1 + 3, -16, 12, 10, 0xffe0b5)
  }
  // Newsstand alcove (north side, x 12 to 22) with free papers.
  {
    floor(12, 22, -30, -24, h1)
    room(12, 22, -30, -23.6, h1)
    wallZ(-24, 10, 12, h1, ceil1)
    wallZ(-24, 22, 30, h1, ceil1)
    wallX(12, -30, -24, h1, ceil1)
    wallX(22, -30, -24, h1, ceil1)
    wallZ(-30, 12, 22, h1, ceil1, oak)
    ceiling(12, 22, -30, -24, ceil1)
    sign('Newsstand', 17, h1 + 2.9, -29.85, 2.2)
    const papers = [
      [0xf4f1e8, '#f4f1e8', 'The New York Times'],
      [0xece6d6, '#ece6d6', 'The Wall Street Journal'],
      [0xf6f2e9, '#f6f2e9', 'Financial Times'],
    ]
    for (const [i, [tone, css, title]] of papers.entries()) {
      const x = 14.5 + i * 2.5
      k.box(iron, x, h1 + 0.7, -29.5, 1.8, 1.4, 0.5)
      for (let r = 0; r < 3; r++) {
        k.box(tone as number, x, h1 + 0.3 + r * 0.42, -29.27, 1.5, 0.3, 0.06, 0, 0, -0.35)
        k.label(title as string, x, h1 + 0.37 + r * 0.42, -29.22, 1.4, 0.12, 0, css as string, '#111', 'bold 46px Georgia')
      }
      block(x, -29.5, 1.8, 0.5, h1)
    }
    for (const x of [14, 20]) lounge(x, -26.2, 0, h1)
    plaque('Free daily papers for Kelley students', 17, h1 + 1.9, -29.8)
  }
  // Business/SPEA Library (north side, x -36 to -12).
  {
    const x0 = -36,
      x1 = -12,
      z0 = -38
    floor(x0, x1, z0, -24, h1, carpet)
    room(x0, x1, z0, -24, h1)
    flat(-26, -20, -24.4, -23.6, h1)
    partition(-24, x0, x1, h1, ceil1, [[-26, -20]], plaster)
    wallZ(-24, -12, -10, h1, ceil1)
    wallX(x0, z0, -20, h1, ceil1)
    wallX(-10, z0, -24, h1, ceil1)
    wallX(x1, z0, -24, h1, ceil1)
    wallZ(z0, x0, x1, h1, ceil1)
    ceiling(x0, x1, z0, -24, ceil1)
    k.label('BUSINESS / SPEA LIBRARY', -23, h1 + 2.65, -23.86, 5.4, 0.42, 0, '#2b2623', '#f6efe1', 'bold 66px Georgia')
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) studyTable(-31 + i * 4.6, -27.8 - j * 3.6, h1)
    for (let i = 0; i < 5; i++) shelf(-33.5 + i * 3, -37.55, 2.6, h1)
    // Glass group study rooms along the east side, and a quiet room.
    for (const z of [-27.5, -31.5, -35.5]) {
      k.box(glass, -15.5, h1 + 1.4, z, 0.04, 2.8, 3.6)
      k.box(oakDark, -15.5, h1 + 2.85, z, 0.1, 0.1, 3.6)
      table(-13.8, z, 1.4, 2.2, h1)
      chair(-14.8, z - 0.6, -pi / 2, h1)
      chair(-14.8, z + 0.6, -pi / 2, h1)
      chair(-12.8, z, pi / 2, h1)
      k.box(iron, -12.15, h1 + 1.5, z, 0.05, 0.9, 1.6)
      blocks.push({ x0: -16, x1: -12, z0: z - 1.9, z1: z + 1.9, y: h1 })
    }
    k.box(oakDark, -15.5, h1 + 1.4, -25.65, 0.12, 2.8, 0.1)
    plaque('Group study · Reserve online', -15.4, h1 + 2.4, -26, -pi / 2)
    plaque('Quiet room', -35.85, h1 + 2.2, -30, pi / 2)
    k.box(0xddd6c8, -30, h1 + 0.55, -25.4, 3, 1.1, 0.9)
    plaque('Research help · Tutoring', -30, h1 + 1.45, -24.92)
    block(-30, -25.4, 3, 0.9, h1)
    k.point(-23, h1 + 3, -31, 22, 18, 0xfff1dc)
  }
  // Spine doors on the north wall beyond the library and newsstand.
  wallZ(-24, -36, -26, h1, ceil1)
  officeDoor(26, -24, h1, 1, 'Undergraduate Program')
  wallX(-36, -24, -20, h1, ceil1)
  wallX(30, -24, -20, h1, ceil1)

  // =========================================================
  // Switchback stair core (x 12 to 18, z -20 to -12), all floors.
  // =========================================================
  const lanes = { a: [12.15, 14.95], b: [15.05, 17.85] }
  for (let f = 1; f < 3; f++) {
    const base = L[f],
      next = L[f + 1],
      mid = (base + next) / 2
    if (f === 1) flat(lanes.a[0], lanes.a[1], -20.45, -19.95, base)
    else flat(12.15, 17.85, -20.45, -19.95, base)
    if (f === 2) flat(lanes.b[0], lanes.b[1], -20.45, -19.95, next)
    ramp(lanes.a[0], lanes.a[1], -20, base, -16.4, mid)
    flat(12.15, 17.85, -16.4, -12.5, mid)
    ramp(lanes.b[0], lanes.b[1], -16.4, mid, -20, next)
    const n = 12
    for (let i = 0; i < n; i++) {
      const rise = ((i + 1) * (mid - base)) / n
      k.box(darkTerrazzo, 13.55, base + rise - 0.1, -20 + (i + 0.5) * 0.3, 2.8, 0.2, 0.3)
      k.box(darkTerrazzo, 16.45, mid + rise - 0.1, -16.4 - (i + 0.5) * 0.3, 2.8, 0.2, 0.3)
    }
    // Sloped soffits under each flight.
    const run = 3.6,
      tilt = Math.atan2(mid - base, run)
    k.box(plaster, 13.55, (base + mid) / 2 - 0.3, -18.2, 2.8, 0.2, Math.hypot(run, mid - base), 0, 0, tilt)
    k.box(plaster, 16.45, (mid + next) / 2 - 0.3, -18.2, 2.8, 0.2, Math.hypot(run, mid - base), 0, 0, -tilt)
    k.box(darkTerrazzo, 15, mid - 0.15, -14.45, 5.7, 0.3, 3.9)
    railing([15, -20], [15, -16.4], base + (mid - base) * 0.5 - 0.6, false)
    k.box(plaster, 15, (base + next) / 2, -18.2, 0.1, next - base, 3.6)
    sign(`${f === 1 ? '2' : '3'} ↑`, 16.45, next + 2.4, -20.1, 0.8, pi)
  }
  wallX(12, -20, -12, h1, L[3] + 3.9)
  wallX(18, -20, -12, h1, L[3] + 3.9)
  wallZ(-12, 12, 18, h1, L[3] + 3.9)
  k.box(tile, 15, L[3] + 3.95, -16, 6, 0.1, 8)
  railing([12.2, -20], [14.95, -20], L[3], false)

  // =========================================================
  // Level 2 (5.6): gallery, Prebys, classroom 2075, Marketing, bridge.
  // =========================================================
  const h2 = L[2],
    ceil2 = h2 + 3.9
  floor(-41.5, 30, -24, -20, h2)
  flat(-41.15, 29.65, -23.65, -20.35, h2)
  ceiling(-41.5, 30, -24, -20, ceil2)
  // Gallery rail over the atrium.
  railing([-10, -20], [10, -20], h2)
  k.box(oak, 0, h2 - 0.25, -19.9, 20, 0.5, 0.3)
  // Wall over the Commons' north side up to level 2.
  wallX(-41.5, -24, -20, h2, ceil2)
  wallX(30, -24, -20, h2, ceil2)
  wallZ(-20, -37, -36, h2, ceil2)
  // Prebys Career Services Center
  {
    const x0 = -34,
      x1 = -12
    floor(x0, x1, -20, -10, h2, carpet)
    room(x0, x1, -20, -10, h2)
    flat(-25, -21, -20.4, -19.6, h2)
    partition(-20, -36, -10, h2, ceil2, [[-25, -21]], plaster, true)
    wallX(x0, -20, -10, h2, ceil2)
    wallX(x1, -20, -10, h2, ceil2)
    wallZ(-10, x0, x1, h2, ceil2)
    ceiling(x0, x1, -20, -10, ceil2)
    k.label('PREBYS CAREER SERVICES CENTER', -23, h2 + 2.65, -20.13, 5.4, 0.42, pi, '#990000', '#ffffff', 'bold 62px Georgia')
    // Front desk, waiting lounge and a row of interview rooms.
    k.box(oak, -23, h2 + 0.55, -15.6, 4, 1.1, 0.8)
    k.box(0xf1ece2, -23, h2 + 1.12, -15.6, 4.1, 0.05, 0.9)
    block(-23, -15.6, 4, 0.8, h2)
    plaque('Check in here', -23, h2 + 0.75, -16.02, pi)
    k.box(kelleyRed, -23, h2 + 2.1, -10.14, 7, 1.6, 0.05)
    k.label('Find your path · Internships · Full-time · Coaching', -23, h2 + 2.1, -10.2, 6.6, 0.5, pi, '#990000', '#ffffff', '600 50px Arial')
    for (const x of [-30.5, -29.4, -28.3]) lounge(x, -17.8, 0, h2)
    for (const x of [-17, -15.9]) lounge(x, -17.8, 0, h2)
    for (let i = 0; i < 5; i++) {
      const x = -32 + i * 4.4
      k.box(glass, x, h2 + 1.4, -13.2, 3.8, 2.8, 0.04)
      k.box(oakDark, x - 1.95, h2 + 1.4, -13.2, 0.1, 2.8, 0.12)
      plaque('Interview ' + (i + 1), x, h2 + 2.4, -13.15, pi)
      table(x, -11.6, 1.4, 0.8, h2)
      chair(x, -12.3, pi, h2)
      chair(x, -10.9, 0, h2)
    }
    blocks.push({ x0: -34, x1: -12, z0: -13.5, z1: -10, y: h2 })
    k.point(-23, h2 + 3, -15, 16, 15)
  }
  // Classroom 2075, tiered lecture hall (rows are seating, walk the aisles).
  {
    const x0 = -10,
      x1 = 10,
      z0 = -38
    floor(x0, x1, z0, -24, h2, carpet)
    room(x0, x1, z0, -24, h2)
    for (const d of [-7, 7]) flat(d - 1, d + 1, -24.4, -23.6, h2)
    partition(-24, -10, 10, h2, ceil2, [[-8, -6], [6, 8]], plaster)
    wallX(x0, z0, -24, h2, ceil2)
    wallX(x1, z0, -24, h2, ceil2)
    wallZ(z0, x0, x1, h2, ceil2, oak)
    ceiling(x0, x1, z0, -24, ceil2)
    plaque('2075', -9.2, h2 + 2.2, -23.88)
    plaque('2075', 8.8, h2 + 2.2, -23.88)
    // Front wall: two projection screens and the lectern.
    for (const u of [-4, 4]) {
      k.box(0xf7f7f5, u, h2 + 2.5, -37.85, 5, 2.4, 0.04)
      k.label(u < 0 ? 'A201 · Financial Accounting' : 'Case competition · Final round', u, h2 + 2.5, -37.8, 4.6, 0.5, 0, '#f7f7f5', '#7a1020', 'bold 52px Arial')
    }
    k.box(oakDark, 0, h2 + 0.55, -35.6, 1, 1.1, 0.7)
    block(0, -35.6, 1, 0.7, h2)
    k.box(oakDark, 0, h2 + 0.4, -35.6, 6, 0.8, 1.2)
    block(0, -35.6, 6, 1.2, h2)
    // Curved rows, approximated by straight tiered rows. Center aisle open.
    for (let r = 0; r < 6; r++) {
      const z = -32.5 + r * 1.3,
        rise = r * 0.12
      for (const side of [-1, 1]) {
        const cx = side * 4.5
        k.box(0xddd6c8, cx, h2 + rise / 2, z + 0.2, 7, rise + 0.02, 1.3)
        k.box(oak, cx, h2 + rise + 0.76, z - 0.2, 7, 0.05, 0.5)
        k.box(oakDark, cx, h2 + rise + 0.4, z - 0.42, 7, 0.75, 0.05)
        for (let i = 0; i < 8; i++) chair(cx - 3.1 + i * 0.88, z + 0.35, 0, h2 + rise, leather)
        blocks.push({ x0: cx - 3.6, x1: cx + 3.6, z0: z - 0.55, z1: z + 0.85, y: h2 })
      }
    }
  }
  // Department of Marketing suite.
  {
    const x0 = -34,
      x1 = -12,
      z0 = -34
    floor(x0, x1, z0, -24, h2, carpet)
    room(x0, x1, z0, -24, h2)
    flat(-20, -17, -24.4, -23.6, h2)
    partition(-24, -41.5, -10, h2, ceil2, [[-20, -17]], plaster, true)
    wallX(x0, z0, -24, h2, ceil2)
    wallX(x1, z0, -24, h2, ceil2)
    wallZ(z0, x0, x1, h2, ceil2)
    ceiling(x0, x1, z0, -24, ceil2)
    k.label('DEPARTMENT OF MARKETING', -18.5, h2 + 2.65, -23.86, 4.6, 0.4, 0, '#2b2623', '#f6efe1', 'bold 62px Georgia')
    k.box(oak, -29.5, h2 + 0.55, -26.8, 3.4, 1.1, 0.8)
    block(-29.5, -26.8, 3.4, 0.8, h2)
    lounge(-14.2, -26.5, -pi / 2, h2)
    lounge(-14.2, -27.6, -pi / 2, h2)
    for (let i = 0; i < 6; i++) officeDoor(-32.5 + i * 3.2, -34, h2, 1, ['Office hours', 'Faculty', 'Faculty', 'Chair', 'Faculty', 'Faculty'][i])
    table(-19, -29.5, 4.2, 1.6, h2)
    for (let i = 0; i < 4; i++) {
      chair(-20.6 + i * 1.05, -30.6, pi, h2)
      chair(-20.6 + i * 1.05, -28.4, 0, h2)
    }
    plaque('Office hours · Ask your professor', -27, h2 + 1.6, -24.12, pi)
  }
  // Rooms east of the stair on level 2 are classrooms.
  wallZ(-20, 18, 30, h2, ceil2)
  officeDoor(22, -20, h2, -1, '2100')
  officeDoor(27, -20, h2, -1, '2105')
  wallZ(-24, 10, 30, h2, ceil2)
  officeDoor(14, -24, h2, 1, '2081')
  officeDoor(22, -24, h2, 1, '2090')
  wallZ(-24, -41.5, -34, h2, ceil2)

  // ---------- Fee Lane bridge to Godfrey (level 2, heading +z) ----------
  // Matches the corridor finish in kelley.ts: navy terrazzo with cream
  // inlay, white walls and ceiling light strips. Photographs of Kelley
  // supporters line the north wall, windows on the south wall look toward
  // the Arboretum and the Metz Carillon (Kelley tour). The ticker runs
  // along the top of the north wall (Ryan, Dec 16).
  {
    const bx0 = -41.5,
      bx1 = -37,
      zA = -20,
      zB = 26,
      cx = (bx0 + bx1) / 2,
      len = zB - zA
    floor(bx0, bx1, zA, zB, h2, navyTerrazzo)
    flat(bx0 + 0.35, bx1 - 0.35, zA - 1, zB - 0.35, h2)
    for (const k2 of [-1, 1]) k.box(0xf1ead8, cx + k2 * 1.4, h2 + 0.006, (zA + zB) / 2, 0.16, 0.01, len)
    for (let z = zA + 2; z < zB; z += 3.85) k.box(0xf1ead8, cx, h2 + 0.006, z, 2.8, 0.01, 0.16)
    const roofY = h2 + 3.6
    k.box(plaster, cx, roofY + 0.05, (zA + zB) / 2, bx1 - bx0, 0.1, len)
    for (let z = zA + 2; z < zB; z += 4.6) k.box(strip, cx, roofY - 0.01, z, 1.2, 0.02, 0.22)
    wallX(bx0, zA, zB, h2, roofY, plaster, 0.3)
    // South wall: Hodge interior until z = -6, then windows over Fee Lane.
    wallX(bx1, zA, -6, h2, roofY, plaster, 0.3)
    wallX(bx1, -6, zB, h2, h2 + 0.9, plaster, 0.3)
    wallX(bx1, -6, zB, h2 + 3.1, roofY, plaster, 0.3)
    k.flat(backdrop('arboretum'), -27, h2 + 1, 30, 76, 26, -pi / 2)
    for (let z = -5.5; z < zB - 0.5; z += 2.6) {
      k.box(glass, bx1, h2 + 2, z + 1.3, 0.03, 2.2, 2.5)
      k.box(stone, bx1, h2 + 2, z, 0.34, 2.2, 0.16)
    }
    k.box(stone, bx1 - 0.25, h2 + 0.92, 10, 0.3, 0.06, 32)
    // Donor portraits with maroon mats on the north wall.
    for (let z = zA + 3; z < zB - 2; z += 2.4) {
      k.box(0x6b1a24, bx0 + 0.17, h2 + 1.65, z, 0.03, 1.1, 0.85)
      k.box(oakDark, bx0 + 0.165, h2 + 1.65, z, 0.02, 1.16, 0.91)
      const tone = [0xb9a48c, 0x8d7a66, 0xc8b8a2, 0x9e8c78][Math.floor(random() * 4)]
      k.box(tone, bx0 + 0.19, h2 + 1.72, z, 0.01, 0.62, 0.48)
      k.box(0x3c3633, bx0 + 0.195, h2 + 1.58, z, 0.01, 0.3, 0.36)
    }
    // Graduate program office door in the north wall.
    k.box(oakDark, bx0 + 0.17, h2 + 1.12, -12, 0.04, 2.22, 0.95)
    plaque('Graduate programs', bx0 + 0.18, h2 + 2.45, -12, pi / 2)
    // Ticker band along the top of the north wall, facing south into the corridor.
    const { mat: tickerMat, aspect } = led()
    const tickerH = 0.36
    const g = new T.PlaneGeometry(len - 3, tickerH)
    const uvs = g.getAttribute('uv')
    const repeat = (len - 3) / (tickerH * aspect)
    for (let i = 0; i < uvs.count; i++) uvs.setX(i, uvs.getX(i) * repeat)
    k.box(iron, bx0 + 0.2, roofY - 0.38, (zA + zB) / 2, 0.08, tickerH + 0.12, len - 2.8)
    k.add(g, tickerMat, bx0 + 0.25, roofY - 0.38, (zA + zB) / 2, pi / 2)
    // Godfrey end: glass doors and a sign. The walk ends here for now.
    wallZ(zB, bx0, bx1, h2, roofY, stone)
    k.box(glass, cx, h2 + 1.2, zB - 0.2, 3, 2.4, 0.04)
    k.box(steel, cx, h2 + 1.2, zB - 0.18, 0.06, 2.4, 0.06)
    k.label('GODFREY CENTER →', cx, h2 + 2.85, zB - 0.22, 2.6, 0.36, pi, '#2b2623', '#f6efe1', 'bold 60px Georgia')
    plaque('Fee Lane bridge', cx, h2 + 2.85, zA + 0.5)
    k.point(cx, h2 + 2.8, 0, 14, 22)
  }

  // =========================================================
  // Level 3 (10.0): Aron Investment Center, Advising, Study Abroad & Honors.
  // =========================================================
  const h3 = L[3],
    ceil3 = h3 + 3.9
  floor(-36, 30, -24, -20, h3)
  flat(-35.65, 29.65, -23.65, -20.35, h3)
  ceiling(-36, 30, -24, -20, ceil3)
  wallX(-36, -24, -20, h3, ceil3)
  wallX(30, -24, -20, h3, ceil3)
  wallZ(-24, -12, 30, h3, ceil3)
  officeDoor(4, -24, h3, 1, 'Kelley Office of Diversity')
  officeDoor(22, -24, h3, 1, 'Faculty offices')
  wallZ(-20, 18, 30, h3, ceil3)
  officeDoor(24, -20, h3, -1, 'Undergraduate Program Office')
  // Dan and Maureen Aron Investment Center (unconfirmed location).
  {
    const x0 = -9,
      x1 = 9,
      z0 = -20,
      z1 = -14.6
    floor(x0, x1, z0, z1, h3, carpet)
    room(x0, x1, z0, z1, h3)
    flat(-1, 1, -20.4, -19.6, h3)
    // Soffit under the box, seen from the Commons.
    k.box(oak, 0, h3 - 0.5, (z0 + z1) / 2, 18.4, 0.7, z1 - z0 + 0.2)
    partition(-20, -12, 12, h3, ceil3, [[-1, 1]], oak)
    wallX(x0, z0, z1, h3, ceil3, oak)
    wallX(x1, z0, z1, h3, ceil3, oak)
    // Window wall over the Commons: oak frame, glazing, deep sill.
    k.box(oak, 0, h3 + 0.5, z1, 18.2, 1, 0.3)
    k.box(oak, 0, ceil3 - 0.4, z1, 18.2, 0.8, 0.3)
    for (let x = -9; x <= 9; x += 2.25) k.box(oak, x, h3 + 1.85, z1, 0.18, 1.9, 0.3)
    k.box(glass, 0, h3 + 1.85, z1, 18, 1.8, 0.03)
    k.box(oakDark, 0, h3 - 0.05, z1 + 0.1, 18.4, 0.5, 0.25)
    ceiling(x0, x1, z0, z1, ceil3)
    k.label('DAN AND MAUREEN ARON INVESTMENT CENTER', 0, h3 + 2.7, -20.13, 6.4, 0.38, pi, '#2b2623', '#f6efe1', 'bold 58px Georgia')
    // Card reader beside the door: Investment Management Workshop students only.
    k.box(iron, 1.4, h3 + 1.2, -20.14, 0.12, 0.18, 0.04)
    k.box(glowing(0x31d16b, 1.3), 1.4, h3 + 1.25, -20.16, 0.04, 0.02, 0.01)
    // Market wall at the east end and the ticker across the back wall.
    k.box(iron, 8.85, h3 + 2, -17.3, 0.1, 2, 4.2)
    k.flat(screen(4, 2, (c, w, h) => {
      c.fillStyle = '#06080b'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#ffa028'
      c.lineWidth = 3
      for (let p = 0; p < 2; p++) {
        c.beginPath()
        let y = h * (0.5 + p * 0.2)
        for (let x = 0; x < w / 2 - 20; x += 6) {
          y += (random() - 0.48) * 9
          c.lineTo(x + 10 + p * (w / 2), y)
        }
        c.stroke()
      }
      c.fillStyle = '#fff'
      c.font = 'bold 22px monospace'
      c.fillText('S&P 500', 14, 26)
      c.fillText('10Y UST', w / 2 + 14, 26)
    }), 8.79, h3 + 2, -17.3, 4, 1.9, -pi / 2)
    const { mat: tickerMat, aspect } = led()
    const g = new T.PlaneGeometry(17, 0.3)
    const uvs = g.getAttribute('uv')
    for (let i = 0; i < uvs.count; i++) uvs.setX(i, (uvs.getX(i) * 17) / (0.3 * aspect))
    k.box(iron, 0, ceil3 - 0.35, z0 + 0.14, 17.2, 0.4, 0.06)
    k.add(g, tickerMat, 0, ceil3 - 0.35, z0 + 0.18)
    // Two rows of Bloomberg terminals with the aisle between them.
    for (const x of [-7, -4.6, 3.4, 5.8]) terminal(x, -19.3, h3, 1)
    for (const x of [-7, -4.6, -2.2, 0.2, 2.6, 5]) terminal(x, -15.25, h3, -1)
    k.point(0, h3 + 3, -17.3, 14, 14, 0xfff6e6)
  }
  // Undergraduate Advising (north)
  {
    const x0 = -34,
      x1 = -12,
      z0 = -36
    floor(x0, x1, z0, -24, h3, carpet)
    room(x0, x1, z0, -24, h3)
    flat(-24, -21, -24.4, -23.6, h3)
    partition(-24, -36, -12, h3, ceil3, [[-24, -21]], plaster, true)
    wallX(x0, z0, -24, h3, ceil3)
    wallX(x1, z0, -24, h3, ceil3)
    wallZ(z0, x0, x1, h3, ceil3)
    ceiling(x0, x1, z0, -24, ceil3)
    k.label('UNDERGRADUATE ADVISING', -22.5, h3 + 2.65, -23.86, 4.6, 0.4, 0, '#2b2623', '#f6efe1', 'bold 62px Georgia')
    k.box(oak, -29.5, h3 + 0.55, -27.6, 4.2, 1.1, 0.8)
    block(-29.5, -27.6, 4.2, 0.8, h3)
    plaque('Check in for your appointment', -29.5, h3 + 0.8, -27.18)
    for (const x of [-18.2, -17.1, -16, -14.9]) lounge(x, -27.2, 0, h3)
    for (let i = 0; i < 6; i++) officeDoor(-32 + i * 3.6, -36, h3, 1, 'Advisor')
    k.box(kelleyRed, -22.5, h3 + 2.95, -35.86, 6, 0.8, 0.05)
    k.label('Every student is matched with an advisor', -22.5, h3 + 2.95, -35.82, 5.6, 0.4, 0, '#990000', '#ffffff', '600 48px Arial')
    k.point(-22.5, h3 + 3, -30, 14, 15)
  }
  // Study Abroad and Honors (south), one shared room.
  {
    const x0 = -34,
      x1 = -12
    floor(x0, x1, -20, -10, h3, carpet)
    room(x0, x1, -20, -10, h3)
    flat(-25, -21, -20.4, -19.6, h3)
    partition(-20, -36, -12, h3, ceil3, [[-25, -21]], plaster, true)
    wallZ(-20, -12, -9, h3, ceil3)
    wallX(x0, -20, -10, h3, ceil3)
    wallX(x1, -20, -10, h3, ceil3)
    wallZ(-10, x0, x1, h3, ceil3)
    ceiling(x0, x1, -20, -10, ceil3)
    k.label('STUDY ABROAD · BUSINESS HONORS', -23, h3 + 2.65, -20.13, 5.4, 0.42, pi, '#2b2623', '#f6efe1', 'bold 60px Georgia')
    // World map wall with pins.
    k.flat(screen(4, 2, (c, w, h) => {
      c.fillStyle = '#d9e6ec'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#9fb59a'
      const land = [
        [0.12, 0.3, 0.17, 0.14], [0.2, 0.62, 0.07, 0.16], [0.46, 0.28, 0.09, 0.08],
        [0.49, 0.52, 0.08, 0.16], [0.66, 0.32, 0.16, 0.13], [0.8, 0.7, 0.07, 0.06],
      ]
      for (const [x, y, a, b] of land) {
        c.beginPath()
        c.ellipse(x * w, y * h, a * w, b * h, 0, 0, 2 * pi)
        c.fill()
      }
      c.fillStyle = '#990000'
      for (let i = 0; i < 29; i++) {
        const [x, y, a, b] = land[i % land.length]
        c.beginPath()
        c.arc((x + (random() - 0.5) * a) * w, (y + (random() - 0.5) * b) * h, 5, 0, 2 * pi)
        c.fill()
      }
      c.fillStyle = '#1d2a36'
      c.font = 'bold 30px Georgia'
      c.fillText('Kelley abroad', 20, h - 20)
    }), -23, h3 + 1.9, -10.14, 7, 2.6, pi)
    k.box(oak, -17.5, h3 + 0.55, -16.5, 3.4, 1.1, 0.8)
    block(-17.5, -16.5, 3.4, 0.8, h3)
    plaque('Honors', -17.5, h3 + 1.4, -16.92, pi)
    k.box(oak, -29.5, h3 + 0.55, -16.5, 3.4, 1.1, 0.8)
    block(-29.5, -16.5, 3.4, 0.8, h3)
    plaque('Study abroad', -29.5, h3 + 1.4, -16.92, pi)
    for (const x of [-25.2, -24.1, -21.9, -20.8]) lounge(x, -12.2, pi, h3)
    table(-23, -12.4, 0.8, 0.6, h3, oak, 0.42)
  }

  k.done()
  drawSlide(0)

  // ---------- Walking ----------
  function step(x: number, z: number, y: number) {
    let best: number | undefined
    for (const zn of zones) {
      if (x < zn.x0 || x > zn.x1 || z < zn.z0 || z > zn.z1) continue
      const h = zn.y(x, z)
      if (Math.abs(h - y) > 0.32) continue
      if (best === undefined || Math.abs(h - y) < Math.abs(best - y)) best = h
    }
    if (best === undefined) return
    for (const b of blocks) if (Math.abs(b.y - best) < 0.5 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return
    return best
  }

  function area(x: number, y: number, z: number) {
    if (y < 0.6) return 'Hodge Hall Commons'
    if (x > 12 && x < 18 && z > -20) return 'Stairs'
    if (x < -37 && y > 4) return 'Fee Lane bridge · Godfrey ahead'
    const floorName = y < 4.5 ? '1st floor' : y < 9 ? '2nd floor' : '3rd floor'
    const rooms: [number, number, number, number, number, string][] = [
      [1, -22, -12, -20, -12, 'K-Cove'],
      [1, -34, -24, -20, -12, 'Balance Room'],
      [1, 19, 30, -20, -12, 'Café'],
      [1, 12, 22, -30, -24, 'Newsstand'],
      [1, -36, -12, -38, -24, 'Business/SPEA Library'],
      [2, -34, -12, -20, -10, 'Prebys Career Services'],
      [2, -10, 10, -38, -24, 'Classroom 2075'],
      [2, -34, -12, -34, -24, 'Department of Marketing'],
      [3, -9, 9, -20, -14.6, 'Aron Investment Center'],
      [3, -34, -12, -36, -24, 'Undergraduate Advising'],
      [3, -34, -12, -20, -10, 'Study Abroad & Honors'],
    ]
    const f = y < 4.5 ? 1 : y < 9 ? 2 : 3
    for (const [lv, a, b, c, d, name] of rooms) if (lv === f && x > a && x < b && z > c && z < d) return name
    if (f === 1 && z > -24 && x > -10 && x < 10) return 'Interactive Video Board · ' + floorName
    return floorName
  }

  const guide = hodgeGuide(step)
  let clock = 0
  return {
    scene: k.scene,
    step,
    area,
    guide,
    update(dt: number, camera: T.PerspectiveCamera, still: boolean) {
      if (!still) clock += dt
      const next = Math.floor(clock / 6) % slides.length
      if (next !== slide) {
        slide = next
        drawSlide(next)
      }
      guide.show(true)
      guide.watch(camera)
    },
    leave() {
      guide.show(false)
    },
  }
}
