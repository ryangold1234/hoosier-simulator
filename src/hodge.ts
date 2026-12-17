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
  // Wood tones read from the Kelley tour video and project photos: a honey
  // brown oak, not orange, with darker panels.
  const oak = wood(0x8a6244, 8, 0.42, 3, 1)
  const oakDark = wood(0x5f4029, 6, 0.45, 2, 1)
  const stone = finish(0xece3d0, 0.86)
  const plaster = finish(0xf0ede6, 0.92)
  const cream = finish(0xeee6d6, 0.92)
  const mullion = finish(0xf3f0e8, 0.5)
  const daylit = glowing(0xcfe0ea, 1.05)
  const lampShade = glowing(0xfff4e0, 1.2)
  const walkOff = rug(0x5a2a26, 2, 3)
  const loungeRug = rug(0x6d6a66, 6, 3)
  const tile = finish(0xf3f2ee, 0.96)
  const iron = finish(0x2b2826, 0.48, 0.45)
  const steel = finish(0xb8b9b6, 0.3, 0.6)
  const leather = finish(0x7c766d, 0.82)
  const lattice = finish(0x6d655c, 0.8)
  const crimsonFabric = finish(0x9c2f37, 0.75)
  const kelleyRed = finish(0x990000, 0.6)
  const carpet = rug(0x6a6e76, 10, 10)
  const carpetWarm = rug(0x8b7a6b, 8, 8)
  // Dark herringbone glass mosaic on the window piers.
  const mosaic = pattern(
    paint(128, 256, (c, w, h) => {
      c.fillStyle = '#2c3133'
      c.fillRect(0, 0, w, h)
      for (let y = -16; y < h + 16; y += 8)
        for (let x = 0; x < w; x += 16) {
          c.fillStyle = ['#3b4244', '#252a2c', '#454c4d', '#30373a'][Math.floor(random() * 4)]
          c.save()
          c.translate(x + 8, y)
          c.rotate(((x / 16) % 2 ? 1 : -1) * pi / 4)
          c.fillRect(-7, -2, 14, 4)
          c.restore()
        }
    }),
    1,
    2,
    0xffffff,
    0.35,
  )
  // Pencil drawing of the campus, standing in for the framed mural.
  const sketch = new T.MeshBasicMaterial({
    map: paint(512, 320, (c, w, h) => {
      c.fillStyle = '#efe6d2'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#6b5a45'
      c.lineWidth = 1.2
      for (let i = 0; i < 26; i++) {
        const x = 20 + random() * (w - 90),
          y = 70 + random() * (h - 130),
          bw = 30 + random() * 60,
          bh = 20 + random() * 40
        c.strokeRect(x, y, bw, bh)
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + bw / 2, y - bh * 0.4)
        c.lineTo(x + bw, y)
        c.stroke()
        for (let j = 1; j < 4; j++) c.strokeRect(x + (j * bw) / 4 - 3, y + bh * 0.3, 5, 7)
      }
      c.fillStyle = '#6b5a45'
      c.font = 'italic 20px Georgia'
      c.fillText('Indiana University Bloomington', 18, h - 16)
    }),
  })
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
  const shell = finish(0xbdbab4, 0.6)
  const kRedWall = finish(0xa3262f, 0.85)
  const counter = finish(0xe9e3d6, 0.6)
  const balanceWall = finish(0x34403f, 0.9)
  const maple = wood(0xc9a46e, 6, 0.5, 1, 1)
  const libCarpet = rug(0x3d3f4a, 10, 10)
  const cherry = wood(0x6a4636, 4, 0.45, 2, 1)
  const maroonFabric = finish(0x76363f, 0.85)
  const meshChair = finish(0x3b3b3e, 0.8)
  const deskWhite = finish(0xe6e2d8, 0.55)
  // Upholstery stripes on the Prebys benches and advising chairs.
  const stripes = pattern(
    paint(256, 64, (c, w, h) => {
      const bands = ['#7d2630', '#c9b79c', '#5a3a2e', '#a8443e', '#e7dcc6', '#6b5546']
      for (let x = 0, i = 0; x < w; i++) {
        const bw = 8 + ((i * 7) % 13)
        c.fillStyle = bands[i % bands.length]
        c.fillRect(x, 0, bw, h)
        x += bw
      }
    }),
    2,
    1,
    0xffffff,
    0.9,
  )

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
    // face = +1 when the screens face +z. White desk, two monitors on a
    // pole arm, gray mesh chair.
    table(x, z, 1.5, 0.75, h, deskWhite)
    k.box(steel, x, h + 0.98, z - face * 0.22, 0.05, 0.48, 0.05)
    for (const s of [-0.3, 0.3]) {
      k.box(iron, x + s, h + 1.1, z - face * 0.17, 0.56, 0.36, 0.04)
      k.flat(bloomberg, x + s, h + 1.1, z - face * 0.145, 0.52, 0.32, face > 0 ? 0 : pi)
    }
    k.box(iron, x, h + 0.78, z + face * 0.1, 0.5, 0.02, 0.16)
    chair(x, z + face * 0.75, face > 0 ? 0 : pi, h, meshChair)
  }
  function shelf(x: number, z: number, w: number, h: number, yaw = 0, rows = 5, m: T.Material = oakDark) {
    const tall = rows * 0.42 + 0.1
    k.box(m, x, h + tall / 2, z, w, tall, 0.4, 0, yaw)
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
  // Square iron frame on a single rod, four tall white glass lanterns hung
  // from its corners at staggered drops (Commons photos).
  function lanternPendant(x: number, y: number, z: number, ceil: number, scale = 1) {
    const r = 0.62 * scale,
      hub = y + 1.1 * scale
    k.bar(iron, [x, ceil, z], [x, hub, z], 0.014)
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.bar(iron, [x, hub, z], [x + a * r, y, z + b * r], 0.012)
    k.box(iron, x, y, z - r, 2 * r, 0.04, 0.04)
    k.box(iron, x, y, z + r, 2 * r, 0.04, 0.04)
    k.box(iron, x - r, y, z, 0.04, 0.04, 2 * r)
    k.box(iron, x + r, y, z, 0.04, 0.04, 2 * r)
    for (const [i, [a, b]] of [[-1, -1], [1, -1], [1, 1], [-1, 1]].entries()) {
      const drop = [0.55, 1.05, 0.75, 1.3][i] * scale,
        lx = x + a * r,
        lz = z + b * r,
        ly = y - drop - 0.4 * scale
      k.bar(iron, [lx, y, lz], [lx, ly + 0.42 * scale, lz], 0.008)
      k.box(lantern, lx, ly, lz, 0.26 * scale, 0.78 * scale, 0.26 * scale)
      k.box(iron, lx, ly + 0.41 * scale, lz, 0.3 * scale, 0.05 * scale, 0.3 * scale)
      k.box(iron, lx, ly - 0.41 * scale, lz, 0.3 * scale, 0.05 * scale, 0.3 * scale)
    }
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
  // Commons (level 0). Matched to Kelley's tour video of the Commons and
  // the 2014 project photos (BSA LifeStructures, HKS): cream walls, a two
  // tier limestone window wall on the Tenth Street side with deep splayed
  // reveals, a coffered oak ceiling band over those windows and white tile
  // ceilings with oak beams elsewhere, an oak vestibule with HODGE HALL on
  // its frieze, an oak paneled gallery on the north side, a raised platform
  // with oak newels and iron rails, terrazzo floors, square lantern
  // pendants, gray lounge chairs and red café chairs.
  // =========================================================
  const top = 14
  const northCeil = 12.4
  floor(-10, 10, -15, 3, 0)
  // Light terrazzo field framed by darker gray bands.
  for (const [x, z, w, d] of [
    [0, -1.9, 17.4, 0.4], [0, -13.2, 17.4, 0.4], [-8.7, -7.55, 0.4, 11.7], [8.7, -7.55, 0.4, 11.7], [0, -7.55, 17.4, 0.25],
  ] as const)
    k.box(darkTerrazzo, x, 0.004, z, w, 0.008, d)
  k.box(walkOff, 0, 0.008, -3.4, 2.6, 0.01, 4)
  k.box(loungeRug, 1.2, 0.01, -11.7, 9.4, 0.01, 4.4)
  flat(-9.65, 9.65, -12.9, 0, 0)
  flat(-6.6, 9.65, -14.65, -12.9, 0)
  // Outer vestibule, limestone, between the portico doors and the oak one.
  floor(-2.6, 2.6, 0, 3.2, 0)
  flat(-2.2, 2.2, 0, 2.2, 0)
  for (const s of [-1, 1]) wallX(s * 2.6, 0, 3.2, 0, 3.4, stone)
  k.box(stone, 0, 3.9, 3.2, 5.4, 1.2, 0.3)
  k.box(oakDark, 0, 1.4, 3.1, 4.6, 2.8, 0.1)
  k.box(glass, 0, 1.4, 3.05, 4.4, 2.6, 0.05)
  for (const u of [-1.1, 0, 1.1]) k.box(oakDark, u, 1.4, 3.0, 0.08, 2.7, 0.08)
  k.box(tile, 0, 3.45, 1.6, 5.2, 0.1, 3.2)
  // The oak vestibule standing out into the Commons, glazed double doors with
  // multi-pane transoms, HODGE HALL cut into the frieze, square rosettes.
  {
    const vz = -1.4,
      vh = 4.2
    for (const s of [-1, 1]) {
      k.box(oak, s * 2.8, vh / 2, vz / 2, 0.3, vh, -vz)
      block(s * 2.8, vz / 2, 0.3, -vz, 0, 0.12)
      for (const y of [0.7, 2.1]) k.box(oakDark, s * 2.96, y, vz / 2, 0.04, 1, -vz - 0.4)
    }
    k.box(oak, 0, 3.75, vz, 5.9, 0.9, 0.3)
    k.label('HODGE HALL', 0, 3.75, vz - 0.16, 3.4, 0.5, pi, '#9c6c44', '#5b3a22', 'bold 92px Georgia')
    for (const s of [-1, 1]) {
      k.box(oakDark, s * 2.45, 3.75, vz - 0.16, 0.55, 0.55, 0.04)
      k.box(oak, s * 2.45, 3.75, vz - 0.19, 0.22, 0.22, 0.04, 0, 0, 0, pi / 4)
    }
    k.box(oakDark, 0, vh + 0.06, vz + 0.6, 6.2, 0.14, 1.5)
    // Glazed sidelights either side of the center pair.
    for (const s of [-1, 1]) {
      k.box(oak, s * 1.2, 1.3, vz, 0.12, 2.6, 0.3)
      k.box(oak, s * 2.0, 0.3, vz, 1.5, 0.6, 0.1)
      k.box(glass, s * 2.0, 1.55, vz, 1.5, 1.9, 0.03)
      for (const u of [-0.37, 0.37]) k.box(oak, s * 2.0 + u, 1.55, vz - 0.02, 0.06, 1.95, 0.06)
      for (const y of [0.63, 1.25, 1.88, 2.5]) k.box(oak, s * 2.0, y, vz - 0.02, 1.5, 0.06, 0.06)
      k.box(oak, s * 2.0, 2.62, vz, 1.6, 0.12, 0.3)
      block(s * 2.0, vz, 1.6, 0.3, 0, 0.1)
    }
    for (const cx of [0]) {
      // Transom over each pair.
      k.box(glass, cx, 2.95, vz, 5.4, 0.55, 0.03)
      for (let u = -2.4; u <= 2.4; u += 0.4) k.box(oakDark, cx + u, 2.95, vz - 0.02, 0.05, 0.6, 0.06)
      k.box(oak, cx, 3.25, vz, 5.5, 0.1, 0.3)
      k.box(oak, cx, 2.62, vz, 2.4, 0.12, 0.3)
      // Two leaves, each a 2 by 3 grid of panes over a solid kick panel.
      for (const s of [-1, 1]) {
        const lx = cx + s * 0.55
        k.box(oak, lx, 0.3, vz, 1.06, 0.6, 0.08)
        k.box(glass, lx, 1.55, vz, 0.9, 1.9, 0.03)
        for (const u of [-0.48, 0, 0.48]) k.box(oak, lx + u, 1.55, vz - 0.02, 0.07, 1.95, 0.07)
        for (const y of [0.63, 1.25, 1.88, 2.5]) k.box(oak, lx, y, vz - 0.02, 1.06, 0.07, 0.07)
        k.box(steel, lx - s * 0.38, 1.1, vz - 0.08, 0.04, 0.5, 0.04)
      }
    }
    k.box(0xc23b3b, 0, vh + 0.45, 0.02 - 0.2, 0.5, 0.2, 0.04)
    k.label('EXIT', 0, vh + 0.45, -0.2 - 0.03, 0.42, 0.16, pi, '#f2efe8', '#c23b3b', 'bold 60px Arial')
  }
  // Front wall (z = 0): cream plaster with a tall window each side.
  wallZ(0, -10, -2.6, 0, top, cream, 0.5)
  wallZ(0, 2.6, 10, 0, top, cream, 0.5)
  wallZ(0, -2.6, 2.6, 3.4, top, cream, 0.5)
  const tenth = backdrop('tenth')
  k.flat(tenth, 0, 7, 12, 40, 20, pi)
  for (const u of [-6.5, 6.5]) {
    k.box(daylit, u, 3.6, -0.2, 1.7, 5.2, 0.02)
    for (const v of [-0.27, 0.27]) k.box(mullion, u + v, 3.6, -0.24, 0.05, 5.2, 0.05)
    for (const y of [2.2, 4.6, 5.4]) k.box(mullion, u, y, -0.24, 1.7, 0.05, 0.05)
    k.box(stone, u, 0.92, -0.34, 2, 0.1, 0.25)
    k.box(stone, u, 6.25, -0.3, 2, 0.15, 0.2)
  }
  // Tenth Street wall (x = 10): four bays, piers with dark mosaic panels and
  // a lit slot, oak wainscot and window seats, splayed reveals.
  const bays = [-13, -9.5, -6, -2.5]
  k.flat(tenth, 22, 6, -1, 22, 18, -pi / 2)
  k.box(stone, 10.2, top / 2, -14.65, 0.8, top, 0.7)
  k.box(stone, 10.2, top / 2, -0.6, 0.8, top, 1.2)
  for (const [i, z] of bays.entries()) {
    const w = 2.6
    // Oak wainscot and seat under the window, spandrel between tiers, head.
    k.box(oakDark, 9.9, 0.48, z, 0.3, 0.96, w)
    for (const u of [-0.65, 0.65]) k.box(oak, 9.74, 0.48, z + u, 0.03, 0.66, 1.05)
    k.box(oak, 9.62, 1, z, 0.65, 0.08, w + 0.1)
    block(9.62, z, 0.65, w, 0, 0)
    k.box(stone, 10.2, 5.95, z, 0.8, 1.1, w)
    k.box(stone, 10.2, 13.2, z, 0.8, 1.6, w)
    for (const [lo, hi, panes] of [[1.04, 5.4, 3], [6.5, 12.4, 3]] as const) {
      const yc = (lo + hi) / 2,
        ht = hi - lo
      k.box(glass, 10.3, yc, z, 0.03, ht, w - 0.5)
      for (let m = 1; m < panes; m++) k.box(mullion, 10.28, yc, z - (w - 0.5) / 2 + (m * (w - 0.5)) / panes, 0.08, ht, 0.07)
      // Small-paned transom near the head of each light.
      for (const y of [hi - 0.95, hi - 0.45]) k.box(mullion, 10.28, y, z, 0.07, 0.05, w - 0.5)
      for (let m = 0; m < panes * 2; m++) k.box(mullion, 10.28, hi - 0.7, z - (w - 0.5) / 2 + ((m + 0.5) * (w - 0.5)) / (panes * 2), 0.06, 0.5, 0.04)
      if (lo > 1.2) for (let y = lo + 1.5; y < hi - 1; y += 1.5) k.box(mullion, 10.28, y, z, 0.07, 0.05, w - 0.5)
      // Splayed reveals, wider on the room side.
      for (const s of [-1, 1]) k.box(stone, 9.98, yc, z + s * (w / 2 - 0.05), 0.62, ht, 0.12, 0, s * 0.45)
      k.box(stone, 9.98, lo - 0.03, z, 0.62, 0.06, w)
    }
    // Pier to the right of each bay: mosaic panel with a light slot.
    const pz = z + 1.75
    if (i < bays.length - 1) {
      k.box(stone, 10.2, top / 2, pz, 0.8, top, 0.9)
      for (const y of [3.9, 10]) {
        k.box(mosaic, 9.79, y, pz, 0.02, 4.4, 0.5)
        k.box(strip, 9.775, y, pz, 0.01, 2.2, 0.1)
      }
    }
  }
  // North side: an oak paneled gallery at the second floor on cream walls,
  // a white tile ceiling under it with oak beams, interior windows above.
  wallX(-10, -15, 0, 0, top, cream, 0.3)
  k.box(oakDark, -9.84, 0.5, -7.5, 0.04, 1, 15)
  k.box(oak, -9.82, 1.02, -7.5, 0.06, 0.06, 15)
  floor(-10, -6, -20, 0, L[2])
  k.box(tile, -8, L[2] - slab - 0.05, -10, 4, 0.08, 20)
  for (let z = -18; z < 0; z += 3) k.box(oak, -8, L[2] - slab - 0.3, z, 4, 0.45, 0.3)
  k.box(oak, -6, L[2] - 0.45, -10, 0.35, 1.25, 20)
  for (let z = -19; z < 0; z += 1.25) {
    k.box(oakDark, -6.19, L[2] - 0.45, z, 0.02, 0.62, 0.62)
    k.box(oak, -6.21, L[2] - 0.45, z, 0.02, 0.44, 0.44)
  }
  railing([-6, -20], [-6, -0.3], L[2])
  for (let z = -20; z <= 0; z += 5) k.box(oak, -6, L[2] + 0.6, Math.min(z, -0.3), 0.32, 1.2, 0.32)
  flat(-9.65, -6.35, -20.5, -0.35, L[2])
  k.box(oak, -8, L[2] + 0.02, -0.25, 4, 1.1, 0.3)
  // Campus drawing on the north wall under the gallery, after the mural seen
  // in Kelley's Commons video.
  k.box(oakDark, -9.82, 2.9, -9, 0.06, 2.1, 3.3)
  k.flat(sketch, -9.78, 2.9, -9, 3.1, 1.9, pi / 2)
  // Offices behind the north wall at the second and third floors.
  for (const y of [L[2] + 1.6, L[3] + 1.5])
    for (const z of [-13.2, -9.8, -6.4, -3]) {
      k.box(glass, -9.84, y, z, 0.03, 1.5, 2.3)
      k.box(oak, -9.82, y, z, 0.1, 1.66, 0.1)
      for (const s of [-1, 1]) k.box(oak, -9.82, y, z + s * 1.2, 0.12, 1.66, 0.1)
      for (const s of [-1, 1]) k.box(oak, -9.82, y + s * 0.8, z, 0.12, 0.1, 2.5)
    }
  // Third floor fascia: an oak paneled band on brackets above the gallery.
  k.box(oak, -9.55, L[3] - 0.2, -7.5, 0.7, 0.9, 15)
  for (let z = -14.3; z < 0; z += 1.25) k.box(oakDark, -9.19, L[3] - 0.2, z, 0.02, 0.55, 0.62)
  // Ceilings: oak coffers over the window band, tile and oak beams elsewhere.
  const coffer = 2
  k.box(oak, 6, top + 0.1, -7.5, 8, 0.2, 15)
  for (let x = coffer; x <= 10; x += 1.6) k.box(oakDark, x, top - 0.25, -7.5, 0.22, 0.5, 15)
  for (let z = -15; z <= 0; z += 1.5) k.box(oakDark, 6, top - 0.25, z, 8, 0.5, 0.22)
  for (let x = coffer + 0.8; x < 10; x += 1.6) for (let z = -14.25; z < 0; z += 3) k.box(strip, x, top - 0.02, z, 0.12, 0.02, 0.12)
  k.box(oak, coffer, (top + northCeil) / 2, -7.5, 0.45, top - northCeil + 0.6, 15)
  k.box(tile, -4, northCeil + 0.05, -7.5, 12, 0.1, 15)
  for (let z = -15; z <= 0; z += 3) k.box(oak, -4, northCeil - 0.25, z, 12, 0.5, 0.35)
  k.box(oak, -6, northCeil - 0.25, -7.5, 0.35, 0.5, 15)
  for (let x = -8; x < 2; x += 3) for (let z = -13.5; z < 0; z += 3) k.box(strip, x, northCeil - 0.01, z, 1.1, 0.02, 0.14)
  // Square lantern pendants hung over the window band and the middle.
  lanternPendant(6, 8.6, -12.2, top)
  lanternPendant(6, 8.9, -7.4, top)
  lanternPendant(6, 8.6, -2.8, top)
  lanternPendant(-2, 7.6, -9.6, northCeil, 0.85)
  lanternPendant(-2, 7.6, -4, northCeil, 0.85)
  // Raised platform at level 1.2: oak paneled front, square oak newels and
  // iron balustrade. Steps on the north side.
  floor(-10, 10, -24, -15, L[1])
  k.box(oak, 1.5, 0.6, -15.1, 17, 1.2, 0.3)
  for (let x = -5.6; x < 10; x += 1.8) {
    k.box(oakDark, x, 0.6, -14.94, 1.3, 0.8, 0.03)
    k.box(oak, x, 0.6, -14.92, 1.1, 0.6, 0.03)
  }
  k.box(stone, 1.5, 0.08, -14.92, 17, 0.16, 0.06)
  railing([-6.6, -15.15], [9.8, -15.15], L[1])
  const newel = (x: number, z: number, base: number, hgt: number) => {
    k.box(oak, x, base + hgt / 2, z, 0.5, hgt, 0.5)
    for (const [dx, dz] of [[0, 0.255], [0, -0.255], [0.255, 0], [-0.255, 0]]) k.box(oakDark, x + dx, base + hgt / 2, z + dz, dz ? 0.3 : 0.02, hgt - 0.5, dz ? 0.02 : 0.3)
    k.box(oak, x, base + hgt + 0.04, z, 0.6, 0.08, 0.6)
    block(x, z, 0.5, 0.5, base > 0.6 ? L[1] : 0, 0.1)
  }
  for (const x of [-6.6, -1.2, 4.4, 9.6]) newel(x, -15.15, 0, 2.4)
  // Stair up from the Commons: light terrazzo treads with dark nosings,
  // oak cheek wall on the left, oak half wall and iron rail on the right.
  const flightTop = -15,
    flightFoot = -12.9
  for (let i = 0; i < 7; i++) {
    const h = ((i + 1) * L[1]) / 7,
      z = flightFoot - (i + 0.5) * 0.3
    k.box(terrazzo, -8.1, h / 2, z, 2.8, h, 0.3)
    k.box(darkTerrazzo, -8.1, h + 0.003, z + 0.12, 2.8, 0.006, 0.06)
  }
  ramp(-9.4, -6.8, flightFoot, 0, flightTop, L[1])
  flat(-9.4, -6.8, flightTop - 0.45, flightTop + 0.05, L[1])
  k.box(oak, -9.65, 0.9, -14, 0.3, 1.8, 2.4)
  k.box(oak, -6.55, 0.5, -13.95, 0.25, 1, 2.1)
  railing([-6.55, -12.9], [-6.55, -15], 0.55, true)
  newel(-6.6, -12.75, 0, 1.6)
  // Lounge chairs on a gray rug in front of the platform; red chairs at
  // small tables by the windows; long tables on the north side.
  for (const [x, z, a] of [
    [-3, -13.6, pi], [-1.9, -13.6, pi], [0.6, -13.6, pi], [1.7, -13.6, pi],
    [-2.4, -10.4, 0], [-0.9, -10.4, 0], [3.8, -10.4, 0], [5.3, -10.4, 0],
    [4.2, -13.6, pi], [5.3, -13.6, pi],
  ] as const)
    lounge(x, z, a)
  for (const x of [-0.6, 4.6]) table(x, -12, 1.1, 0.7, 0, 0x6f675d, 0.42)
  for (const z of [-8.2, -4.8, -2.4]) {
    table(7.9, z, 0.8, 0.8, 0, 0x2f2c2a)
    chair(7.9, z - 0.7, pi, 0)
    chair(7.9, z + 0.7, 0, 0)
    chair(7.2, z, -pi / 2, 0)
  }
  for (const z of [-6, -2.6]) {
    table(-5, z, 2.6, 1.1, 0, oak)
    for (const u of [-0.8, 0.8]) {
      chair(-5 + u, z - 0.85, pi, 0)
      chair(-5 + u, z + 0.85, 0, 0)
    }
    for (const u of [-0.7, 0.7]) {
      k.box(steel, -5 + u, 0.88, z, 0.03, 0.22, 0.03)
      k.box(lampShade, -5 + u, 1.1, z, 0.2, 0.26, 0.2)
    }
  }
  plant(9.1, -14.2, 0)
  plant(-9.1, -0.8, 0)
  k.point(5, 9, -7.5, 50, 26, 0xfff3e2)
  k.point(-3, 4.6, -5, 22, 14, 0xfff1df)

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
    ['Discover our stories', 'The Kelley effect: go from student to momentum'],
    ['Prebys Career Services', 'Resume reviews and coaching · 2nd floor'],
    ['K-Cove', 'Peer help for the required technology courses'],
    ['Balance Room', 'Hammocks, yoga mats and quiet chairs · 1st floor'],
    ['Weather and alerts', 'Safety notices show here when needed'],
    ['Kelley Guides', 'Walk the tour with N · Back with B'],
  ]
  let slide = -1
  function drawSlide(i: number) {
    // Styled after the board in Kelley's tour video: white field, red
    // KELLEY mark, a red call to action and a strip of story tiles, shown
    // across five tall panels.
    const c = boardCanvas.getContext('2d')!
    const w = boardCanvas.width,
      h = boardCanvas.height
    c.fillStyle = '#f2f2f0'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#990000'
    c.fillRect(48, 52, 30, 44)
    c.fillStyle = '#f2f2f0'
    c.fillRect(56, 60, 5, 36)
    c.fillRect(65, 60, 5, 36)
    c.fillStyle = '#3a3a3a'
    c.font = 'bold 50px Arial'
    c.fillText('KELLEY SCHOOL OF BUSINESS', 92, 92)
    c.font = '22px Georgia'
    c.fillStyle = '#7a7a7a'
    c.fillText(slides[i][1].toUpperCase(), 94, 124)
    c.fillStyle = '#990000'
    c.fillRect(w - 380, 140, 360, 34)
    c.fillStyle = '#fff'
    c.font = 'bold 18px Arial'
    c.fillText(slides[i][0].toUpperCase(), w - 368, 163)
    c.fillStyle = '#2c2c2e'
    c.fillRect(0, h - 120, w, 120)
    for (let t = 0; t < 9; t++) {
      c.fillStyle = ['#8a7d70', '#b7a58f', '#5b6670', '#9e8d7b', '#c8b9a6', '#6f6258'][(t + i) % 6]
      c.fillRect(20 + t * 112, h - 104, 96, 90)
      c.fillStyle = '#ffffff55'
      c.beginPath()
      c.arc(68 + t * 112, h - 70, 18, 0, 2 * pi)
      c.fill()
    }
    c.fillStyle = '#00000055'
    for (let x = 1; x < 5; x++) c.fillRect((x * w) / 5 - 1, 0, 2, h)
    boardMap.needsUpdate = true
  }
  const board = new T.MeshBasicMaterial({ map: boardMap })
  // Oak surround and a raised-panel oak base under the screen wall.
  k.box(iron, -2, h1 + 2.4, -23.85, 6.5, 2.2, 0.1)
  k.flat(board, -2, h1 + 2.4, -23.78, 6.4, 2.1)
  for (const s of [-1, 1]) k.box(oak, -2 + s * 3.4, h1 + 2.4, -23.8, 0.3, 2.5, 0.2)
  k.box(oak, -2, h1 + 3.6, -23.8, 7.1, 0.3, 0.2)
  k.box(oak, -2, h1 + 3.95, -23.55, 7.6, 0.25, 0.7)
  k.box(oakDark, -2, h1 + 0.6, -23.8, 6.9, 1.2, 0.2)
  for (let x = -4.95; x < 1; x += 1.18) k.box(oak, x, h1 + 0.6, -23.69, 1.0, 0.9, 0.03)
  k.box(oak, -2, h1 + 1.24, -23.72, 7, 0.08, 0.35)
  plaque('Kelley Interactive Board', 2.3, h1 + 1.7, -23.88)
  // Wood beams over the platform, under the second floor gallery.
  for (const x of [-9.85, 9.85]) k.box(oakDark, x, ceil1 - 0.3, -19.9, 0.3, 0.6, 0.3)
  k.box(oakDark, 0, ceil1 - 0.25, -20, 20, 0.5, 0.4)

  // South side rooms at level 1 (z -20 to -12).
  wallX(-10, -20, -15, h1, top, cream)
  wallX(10, -20, -15, h1, top, stone, 0.5)
  wallZ(-20, 10, 12, h1, top)
  // K-Cove
  {
    const x0 = -22,
      x1 = -12
    // Kelley tour video: red walls, white tile ceiling, light counters on
    // brackets around the walls with monitors, gray carpet, wood door.
    floor(x0, x1, -20, -12, h1, carpet)
    room(x0, x1, -20, -12, h1)
    flat(-18, -16, -20.4, -19.6, h1)
    partition(-20, -36, -10, h1, ceil1, [[-18, -16], [-30, -28]], plaster, true)
    wallX(x0, -20, -12, h1, ceil1, kRedWall)
    wallX(x1, -20, -12, h1, ceil1, kRedWall)
    wallZ(-12, -36, -10, h1, ceil1)
    k.box(kRedWall, (x0 + x1) / 2, (h1 + ceil1) / 2, -12.12, x1 - x0, ceil1 - h1, 0.04)
    k.box(kRedWall, -20, (h1 + ceil1) / 2, -19.88, 4, ceil1 - h1, 0.04)
    k.box(kRedWall, -14, (h1 + ceil1) / 2, -19.88, 4, ceil1 - h1, 0.04)
    ceiling(x0, x1, -20, -12, ceil1)
    k.box(plaster, -17, (h1 + ceil1) / 2, -15.6, 0.6, ceil1 - h1, 0.6)
    block(-17, -15.6, 0.6, 0.6, h1)
    sign('K-Cove · Technology help', -17, h1 + 2.55, -20.13, 3.2, pi)
    k.box(oakDark, -17, h1 + 1.1, -12.17, 1, 2.2, 0.04)
    // Counters around three walls, a monitor and a chair every 1.2 m.
    const desk = (x: number, z: number, yaw: number, len: number) => {
      const c = Math.cos(yaw),
        sn = Math.sin(yaw)
      k.box(counter, x, h1 + 0.76, z, len, 0.05, 0.62, 0, yaw)
      for (let u = -len / 2 + 0.6; u < len / 2; u += 1.2) {
        const px = x + c * u,
          pz = z - sn * u
        k.box(iron, px + sn * 0.2, h1 + 1.02, pz - c * 0.2, 0.5, 0.34, 0.04, 0, yaw)
        k.box(monitorGlow, px + sn * 0.17, h1 + 1.02, pz - c * 0.17, 0.46, 0.3, 0.01, 0, yaw)
        k.box(iron, px + sn * 0.24, h1 + 0.5, pz - c * 0.24, 0.04, 0.5, 0.25, 0, yaw)
        chair(px - sn * 0.55, pz + c * 0.55, yaw + pi, h1, meshChair)
      }
      block(x, z, Math.abs(c) * len + Math.abs(sn) * 0.62, Math.abs(sn) * len + Math.abs(c) * 0.62, h1, 0.05)
    }
    desk(-21.4, -16.4, -pi / 2, 6.4)
    desk(-12.6, -16.4, pi / 2, 6.4)
    desk(-19.8, -12.6, pi, 2.6)
    desk(-14.2, -12.6, pi, 2.6)
  }
  // Balance Room: hammocks, yoga mats, sound-canceling chairs.
  {
    const x0 = -34,
      x1 = -24
    // Kelley tour video: dark slate walls with gray three-lobed acoustic
    // tiles, wood floor, ring pendants, hammocks on steel stands, mats and
    // pod chairs.
    floor(x0, x1, -20, -12, h1, maple)
    room(x0, x1, -20, -12, h1)
    flat(-30, -28, -20.4, -19.6, h1)
    wallX(x0, -20, -12, h1, ceil1, balanceWall)
    wallX(x1, -20, -12, h1, ceil1, balanceWall)
    k.box(balanceWall, -29, (h1 + ceil1) / 2, -12.12, 10, ceil1 - h1, 0.04)
    k.box(balanceWall, -32, (h1 + ceil1) / 2, -19.88, 4, ceil1 - h1, 0.04)
    k.box(balanceWall, -26, (h1 + ceil1) / 2, -19.88, 4, ceil1 - h1, 0.04)
    ceiling(x0, x1, -20, -12, ceil1, false)
    const lobes = new T.MeshStandardMaterial({
      transparent: true,
      roughness: 0.95,
      map: paint(256, 256, (c, w, h) => {
        c.fillStyle = '#9a9c98'
        for (let i = 0; i < 9; i++) {
          const cx = 40 + (i % 3) * 88 + (Math.floor(i / 3) % 2) * 30,
            cy = 40 + Math.floor(i / 3) * 84
          for (let a = 0; a < 3; a++) {
            c.beginPath()
            c.arc(cx + 16 * Math.cos(a * 2.094 + i), cy + 16 * Math.sin(a * 2.094 + i), 13, 0, 2 * pi)
            c.fill()
          }
        }
      }),
    })
    k.flat(lobes, -29, h1 + 2.6, -12.16, 9.6, 2.6, pi)
    k.flat(lobes, x0 + 0.13, h1 + 2.6, -16, 7.6, 2.6, pi / 2)
    for (const x of [-31, -27]) {
      k.box(glowing(0xfff4e6, 1.3), x, ceil1 - 0.55, -16, 1.3, 0.04, 1.3)
      k.bar(steel, [x, ceil1, -16], [x, ceil1 - 0.55, -16], 0.01)
    }
    sign('Balance Room', -29, h1 + 2.55, -20.13, 2.4, pi, '#34403f')
    for (const x of [-32, -29.6]) {
      // Hammock on a curved steel stand.
      for (const s of [-1, 1]) {
        k.bar(steel, [x + s * 1.2, h1 + 0.05, -13.6], [x + s * 1.05, h1 + 1.5, -13.6], 0.035)
        k.bar(steel, [x + s * 1.2, h1 + 0.05, -13.6], [x, h1 + 0.05, -13.6], 0.035)
      }
      k.box(hammock, x, h1 + 0.75, -13.6, 2, 0.08, 0.8, 0.03)
      k.bar(hammock, [x - 1.05, h1 + 1.45, -13.6], [x - 0.95, h1 + 0.8, -13.6], 0.02)
      k.bar(hammock, [x + 1.05, h1 + 1.45, -13.6], [x + 0.95, h1 + 0.8, -13.6], 0.02)
      block(x, -13.6, 2.6, 1, h1)
    }
    for (const [i, x] of [-33, -31.8, -30.6].entries()) k.box([0x6c8fb3, 0x9b7cb6, 0x7fb08d][i], x, h1 + 0.01, -17.5, 0.7, 0.02, 1.8)
    for (const z of [-17.2, -15.3]) {
      // Pod chairs that shut out sound.
      const g = new T.SphereGeometry(0.75, 16, 12, 0, 2 * pi, 0, pi * 0.72)
      k.add(g, shell, -25.3, h1 + 0.95, z, -pi / 2, 0, 0)
      k.box(0x5d5f5c, -25.3, h1 + 0.45, z, 0.9, 0.12, 0.9)
      block(-25.3, z, 1.5, 1.5, h1, 0.05)
    }
  }
  // Café (open counter on the spine).
  {
    const x0 = 19,
      x1 = 30
    // Kelley's café photo: dark open ceiling with round downlights, a red
    // column and orange accent wall, wood floor, tall steel bar tables.
    floor(x0, x1, -20, -12, h1, oakDark)
    room(x0, x1, -21, -12, h1)
    wallX(x0, -20, -12, h1, ceil1, finish(0xc4512b, 0.85))
    wallX(x1, -24, -12, h1, ceil1)
    wallZ(-12, x0, x1, h1, ceil1, kRedWall)
    k.box(0x2a2a2d, (x0 + x1) / 2, ceil1 + 0.05, -16, x1 - x0, 0.1, 8)
    for (let x = x0 + 1.5; x < x1; x += 2.5) for (const z of [-18, -14.5]) k.box(glowing(0xfff1dc, 1.5), x, ceil1 - 0.01, z, 0.3, 0.02, 0.3)
    k.box(kRedWall, 20.2, (h1 + ceil1) / 2, -19.4, 0.5, ceil1 - h1, 0.5)
    block(20.2, -19.4, 0.5, 0.5, h1)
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
    for (const [x, z] of [[21.6, -17.6], [23.8, -18.2], [21.6, -15.2]] as const) {
      k.box(0xe9e4da, x, h1 + 1.05, z, 0.7, 0.04, 0.7)
      k.box(steel, x, h1 + 0.52, z, 0.07, 1.04, 0.07)
      k.box(steel, x, h1 + 0.02, z, 0.5, 0.03, 0.5)
      for (const s of [-1, 1]) {
        k.box(steel, x + s * 0.65, h1 + 0.38, z, 0.05, 0.76, 0.05)
        k.box(0x2b2b2d, x + s * 0.65, h1 + 0.78, z, 0.38, 0.06, 0.38)
      }
      block(x, z, 1.7, 0.7, h1, 0.1)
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
    wallZ(-30, 12, 22, h1, ceil1, cream)
    ceiling(12, 22, -30, -24, ceil1)
    k.box(stone, 17, ceil1 - 0.4, -29.85, 10, 0.4, 0.12)
    // Kelley's newsstand photo: ten black curved bins in a row along the
    // wall, Wall Street Journal headers, a red IDS box and a potted tree.
    for (let i = 0; i < 10; i++) {
      const x = 13.4 + i * 0.68
      k.box(iron, x, h1 + 0.45, -29.6, 0.62, 0.9, 0.5)
      k.box(iron, x, h1 + 0.92, -29.75, 0.62, 0.1, 0.22)
      k.label('THE WALL STREET JOURNAL.', x, h1 + 0.98, -29.63, 0.58, 0.06, 0, '#111', '#e8e4da', 'bold 30px Georgia')
      k.box(0xe8e4da, x, h1 + 0.62, -29.44, 0.5, 0.36, 0.03, 0, 0, -0.5)
    }
    block(16.5, -29.6, 7, 0.5, h1)
    k.box(0xb31b1b, 12.7, h1 + 0.55, -29.5, 0.5, 1.1, 0.45)
    k.label('ids', 12.7, h1 + 0.7, -29.26, 0.4, 0.2, 0, '#b31b1b', '#ffffff', 'bold 70px Georgia')
    block(12.7, -29.5, 0.5, 0.45, h1)
    plant(21.2, -29.3, h1)
    for (const x of [14, 20]) lounge(x, -26.2, 0, h1)
    sign('Newsstand', 17, h1 + 2.9, -29.8, 2.2)
    plaque('Free daily papers for Kelley students', 17, h1 + 1.9, -29.8)
  }
  // Business/SPEA Library (north side, x -36 to -12).
  {
    const x0 = -36,
      x1 = -12,
      z0 = -38
    // Kelley tour video: round columns, an orange and olive band on the
    // walls, a wood slat ceiling bay, low maple shelves, dark carpet.
    floor(x0, x1, z0, -24, h1, libCarpet)
    room(x0, x1, z0, -24, h1)
    flat(-26, -20, -24.4, -23.6, h1)
    for (const [x, z] of [[-30.5, -31.3], [-23, -31.3], [-15.5, -31.3]] as const) {
      k.bar(plaster, [x, h1, z], [x, ceil1, z], 0.32, 0.32, 16)
      block(x, z, 0.64, 0.64, h1, 0.05)
    }
    for (const [y, c] of [[2.45, 0xd9782d], [2.95, 0xb9b04a]] as const) {
      k.box(c, x0 + 0.12, h1 + y, -31, 0.02, 0.5, 13.8)
      k.box(c, (x0 + x1) / 2, h1 + y, z0 + 0.12, x1 - x0, 0.5, 0.02)
    }
    k.box(oak, -23, ceil1 - 0.15, -29.5, 9, 0.1, 6)
    for (let x = -27.3; x < -18.6; x += 0.35) k.box(oakDark, x, ceil1 - 0.25, -29.5, 0.12, 0.12, 6)
    partition(-24, x0, x1, h1, ceil1, [[-26, -20]], plaster)
    wallZ(-24, -12, -10, h1, ceil1)
    wallX(x0, z0, -20, h1, ceil1)
    wallX(-10, z0, -24, h1, ceil1)
    wallX(x1, z0, -24, h1, ceil1)
    wallZ(z0, x0, x1, h1, ceil1)
    ceiling(x0, x1, z0, -24, ceil1)
    k.label('BUSINESS / SPEA LIBRARY', -23, h1 + 2.65, -23.86, 5.4, 0.42, 0, '#2b2623', '#f6efe1', 'bold 66px Georgia')
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) studyTable(-31 + i * 4.6, -27.8 - j * 3.6, h1)
    for (let i = 0; i < 5; i++) shelf(-33.5 + i * 3, -37.55, 2.6, h1, 0, 3, maple)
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
  railing([-6, -20], [10, -20], h2)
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
    // Kelley tour video: the Powell Welcome Center desk under a two-screen
    // wall, rows of striped benches back to back, tall windows on the west.
    k.box(oak, -23, h2 + 0.55, -15.6, 4.4, 1.1, 0.8)
    k.box(0xf1ece2, -23, h2 + 1.12, -15.6, 4.5, 0.05, 0.9)
    block(-23, -15.6, 4.4, 0.8, h2)
    k.label('POWELL WELCOME CENTER', -23, h2 + 0.62, -16.02, 2.8, 0.22, pi, '#6f4a2e', '#f3ead8', 'bold 56px Georgia')
    k.box(iron, -23, h2 + 2.4, -14.95, 3.2, 1, 0.06)
    k.label('Kelley Career Fair · Spring', -23, h2 + 2.4, -15.0, 3.1, 0.92, pi, '#14213a', '#f2efe8', 'bold 64px Arial')
    for (let w = -32.5; w < -13; w += 1.4) {
      k.box(daylit, w, h2 + 2, -10.05, 1.1, 3.4, 0.02)
      k.box(mullion, w, h2 + 2, -10.1, 1.25, 3.55, 0.03)
      k.box(daylit, w, h2 + 2, -10.12, 1.1, 3.4, 0.02)
    }
    const bench = (x: number, z: number) => {
      for (const s of [-1, 1]) {
        k.box(stripes, x, h2 + 0.44, z + s * 0.32, 2.4, 0.14, 0.56)
        k.box(stripes, x, h2 + 0.78, z, 2.4, 0.56, 0.1)
      }
      k.box(oakDark, x, h2 + 0.2, z, 2.4, 0.36, 1.1)
      block(x, z, 2.4, 1.2, h2)
    }
    for (const x of [-31, -27.6]) for (const z of [-18.4, -16.4]) bench(x, z)
    for (const x of [-18.4, -15]) for (const z of [-18.4, -16.4]) bench(x, z)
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
    // Tour video: maroon seats, tall cherry panels on the walls.
    wallX(x0, z0, -24, h2, ceil2, cherry)
    wallX(x1, z0, -24, h2, ceil2, cherry)
    wallZ(z0, x0, x1, h2, ceil2, cherry)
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
        for (let i = 0; i < 8; i++) chair(cx - 3.1 + i * 0.88, z + 0.35, 0, h2 + rise, maroonFabric)
        k.box(steel, side * 1.05, h2 + rise + 0.9, z, 0.05, 0.05, 1.3)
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
    // Glass trophy case with a red back by the suite door (tour video).
    k.box(kRedWall, -14, h2 + 1.3, -23.95, 3, 2.4, 0.04)
    k.box(glass, -14, h2 + 1.3, -23.55, 3, 2.4, 0.03)
    for (const y of [0.7, 1.2, 1.7, 2.2]) k.box(glass, -14, h2 + y, -23.75, 3, 0.02, 0.38)
    for (let i = 0; i < 7; i++) k.box([0xc9a24a, 0xd9d4c8, 0x7a5a3a][i % 3], -15.2 + (i % 4) * 0.8, h2 + 0.84 + Math.floor(i / 4) * 0.5, -23.78, 0.22, 0.26, 0.08)
    block(-14, -23.75, 3, 0.4, h2, 0)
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
    k.box(tile, 0, h3 - 0.86, (z0 + z1) / 2, 17.6, 0.04, z1 - z0 - 0.4)
    // Architect Magazine's 2014 photo of the trading room and Kelley's tour
    // video: tile ceiling, cream walls with an oak chair rail, oak framed
    // glass, a wall of market screens, white desks with dual monitors.
    partition(-20, -12, 12, h3, ceil3, [[-1, 1]], cream)
    wallX(x0, z0, z1, h3, ceil3, cream)
    wallX(x1, z0, z1, h3, ceil3, cream)
    k.box(oak, 0, h3 + 0.9, z0 + 0.12, 18, 0.08, 0.04)
    k.box(0xf7f7f5, -4, h3 + 1.7, z0 + 0.13, 3.2, 1.3, 0.03)
    k.box(oakDark, -4, h3 + 1.7, z0 + 0.12, 3.35, 1.45, 0.02)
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
    // Market wall at the east end: six screens with red title bars.
    k.box(iron, 8.85, h3 + 2.1, -17.3, 0.1, 1.9, 3.8)
    k.flat(screen(4, 2, (c, w, h) => {
      c.fillStyle = '#0b0d10'
      c.fillRect(0, 0, w, h)
      const titles = ["Kelley's Global Indices", 'Market movers', 'S&P 500', '10Y Treasury', 'Most active', 'Sectors']
      for (let i = 0; i < 6; i++) {
        const px = (i % 3) * (w / 3) + 4,
          py = Math.floor(i / 3) * (h / 2) + 4,
          pw = w / 3 - 8,
          ph = h / 2 - 8
        c.fillStyle = '#f2f2f0'
        c.fillRect(px, py, pw, ph)
        c.fillStyle = '#990000'
        c.fillRect(px, py, pw, 22)
        c.fillStyle = '#fff'
        c.font = 'bold 14px Arial'
        c.fillText(titles[i], px + 6, py + 16)
        if (i === 2 || i === 3) {
          c.fillStyle = '#c0392b'
          c.beginPath()
          c.moveTo(px, py + ph)
          let y = py + ph * 0.6
          for (let x = 0; x < pw; x += 6) c.lineTo(px + x, (y += (random() - 0.55) * 8))
          c.lineTo(px + pw, py + ph)
          c.fill()
        } else
          for (let r = 0; r < 7; r++) {
            c.fillStyle = '#333'
            c.font = '12px monospace'
            c.fillText(['AAPL', 'MSFT', 'JPM', 'LLY', 'CMI', 'XOM', 'NVDA'][r], px + 8, py + 42 + r * 15)
            c.fillStyle = random() > 0.45 ? '#1e8e3e' : '#c0392b'
            c.fillText((random() * 4 - 2).toFixed(2) + '%', px + pw - 64, py + 42 + r * 15)
          }
      }
    }), 8.79, h3 + 2.1, -17.3, 3.7, 1.8, -pi / 2)
    for (const z of [-19.2, -15.4]) {
      k.box(iron, 8.8, h3 + 3.2, z, 0.06, 0.5, 0.85)
      k.box(0x1a2a3a, 8.76, h3 + 3.2, z, 0.01, 0.44, 0.78)
    }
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
    for (const x of [-18.2, -17.5, -16.8, -16.1, -15.4]) {
      chair(x, -26.6, 0, h3, stripes)
      chair(x, -28.4, pi, h3, stripes)
    }
    blocks.push({ x0: -18.7, x1: -14.9, z0: -29, z1: -26, y: h3 })
    for (const x of [-32.6, -26.4]) k.box(0x8e9091, x, h3 + 0.7, -27.7, 0.9, 1.4, 0.6)
    for (let i = 0; i < 6; i++) officeDoor(-32 + i * 3.6, -36, h3, 1, 'Advisor')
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
    // Red wall with the white IU trident by the door (tour video).
    k.flat(screen(1.5, 2, (c, w, h) => {
      c.fillStyle = '#990000'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#f4efe6'
      const u = w / 10
      c.fillRect(4.4 * u, 2 * u, 1.2 * u, 7 * u)
      for (const x of [2 * u, 6.8 * u]) c.fillRect(x, 2.4 * u, 1.2 * u, 3.6 * u)
      c.fillRect(2 * u, 5.4 * u, 6 * u, 1 * u)
      c.fillRect(3.4 * u, 8.4 * u, 3.2 * u, 0.8 * u)
      c.fillRect(1.6 * u, 2 * u, 2 * u, 0.6 * u)
      c.fillRect(6.4 * u, 2 * u, 2 * u, 0.6 * u)
      c.fillRect(4 * u, 1.6 * u, 2 * u, 0.6 * u)
    }), -12.14, h3 + 1.95, -15, 4.6, 3.9, -pi / 2)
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
