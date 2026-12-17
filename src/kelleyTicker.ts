// Scrolling stock ticker on the Fee Lane skywalk between Godfrey and Hodge.
// Placement is a best guess: Ryan reports tickers in or on the bridge, but
// the exact band has not been photographed yet. To move it, change TICKER
// below. Nothing else depends on these numbers.
//
// Symbols are real listings with illustrative prices that only scroll; the
// board is not a market feed. The art is drawn here, no photo is used.
import * as T from 'three/webgpu'
import { texture, time, uv, vec2 } from 'three/tsl'
import { atlasContext } from './atlas'
import { add, box, material, type Point } from './builder'

export const TICKER = {
  // 'inside' (Ryan, Dec 16): seen from the street through the windows, a
  // band runs along the top of the far wall inside the walkway. 'outside'
  // mounts it on the exterior just under the cornice instead.
  where: 'inside' as 'inside' | 'outside',
  // Which long walls carry a band: 'south' faces Tenth Street, 'north'
  // faces the Fee Lane garage. Inside, each band faces into the corridor.
  faces: ['south', 'north'] as ('south' | 'north')[],
  // Centre height in metres above the Hodge ground floor datum in kelley.ts.
  // Inside: on the upper corridor's far wall, between the window heads
  // (10.9) and the ceiling (12.0). From Tenth Street it shows through the
  // near windows once you are roughly 60 m or more from the bridge.
  insideHeight: 11.5,
  // Outside: on the stone parapet above the upper windows.
  outsideHeight: 11.75,
  // LED face height and how far it stands off the wall.
  size: 0.44,
  proud: 0.08,
  // Clear distance from each end of the span.
  margin: 2.2,
  // Metres of text per second.
  speed: 1.15,
}

const quotes: [string, number, number][] = [
  ['LLY', 812.4, 1.86],
  ['CMI', 341.25, -0.72],
  ['ELV', 388.9, 0.41],
  ['SPY', 598.12, 0.33],
  ['AAPL', 231.48, -0.58],
  ['JPM', 241.07, 0.94],
  ['GS', 578.6, 1.12],
  ['MSFT', 446.31, 0.27],
  ['BRK.B', 471.05, -0.14],
  ['XOM', 112.36, -1.05],
  ['NVDA', 138.82, 2.31],
  ['DJIA', 42840.3, 0.18],
]

function board() {
  const canvas = document.createElement('canvas')
  const w = 4096,
    h = 64
  const c = atlasContext(canvas, w, h, 8192)
  c.fillStyle = '#050607'
  c.fillRect(0, 0, w, h)
  c.textBaseline = 'middle'
  let x = 30
  for (const [sym, price, change] of quotes) {
    const up = change >= 0
    c.font = 'bold 40px Arial'
    c.fillStyle = '#f2ead2'
    c.fillText(sym, x, 33)
    x += c.measureText(sym).width + 16
    c.font = 'bold 38px Arial'
    c.fillStyle = '#ffc861'
    const p = price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    c.fillText(p, x, 33)
    x += c.measureText(p).width + 14
    // Arrows are drawn as triangles so they do not depend on the font.
    c.fillStyle = up ? '#3fe27a' : '#ff4b4b'
    c.beginPath()
    if (up) {
      c.moveTo(x, 45)
      c.lineTo(x + 26, 45)
      c.lineTo(x + 13, 21)
    } else {
      c.moveTo(x, 21)
      c.lineTo(x + 26, 21)
      c.lineTo(x + 13, 45)
    }
    c.fill()
    x += 34
    const d = (up ? '+' : '') + change.toFixed(2) + '%'
    c.fillText(d, x, 33)
    x += c.measureText(d).width + 70
    if (x > w - 300) break
  }
  // Fine LED pitch so the band reads as a matrix from the sidewalk.
  c.fillStyle = '#00000059'
  for (let i = 0; i < h; i += 4) c.fillRect(0, i, w, 1)
  for (let i = 0; i < w; i += 4) c.fillRect(i, 0, 1, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = T.RepeatWrapping
  map.anisotropy = 8
  return { map, aspect: w / h }
}

let shared: { mat: T.MeshStandardNodeMaterial; aspect: number } | undefined
function led() {
  if (shared) return shared
  const { map, aspect } = board()
  const mat = material(0xffffff, '', 0.42, 0)
  mat.map = map
  // Scroll in texture space on the shared animation clock, so the band
  // needs no per-frame update. Units are board widths per second.
  const metres = TICKER.size * aspect
  const scroll = texture(map, uv().add(vec2(time.mul(TICKER.speed / metres), 0)))
  mat.colorNode = scroll.rgb
  mat.emissiveNode = scroll.rgb.mul(1.9)
  shared = { mat, aspect }
  return shared
}

const housing = material(0x1b1c1e, '', 0.5, 0.55)

// Place one band. `start` and `end` run along the face, `out` points away
// from the wall. Coordinates are world metres.
export function tickerBand(start: Point, end: Point, out: [number, number]) {
  const { mat, aspect } = led()
  const dx = end[0] - start[0],
    dz = end[2] - start[2]
  const length = Math.hypot(dx, dz)
  const a = Math.atan2(-dz, dx)
  const [ox, oz] = out
  const mid: Point = [(start[0] + end[0]) / 2, start[1], (start[2] + end[2]) / 2]
  const s = TICKER.size,
    p = TICKER.proud
  box(housing, mid[0] + ox * p * 0.45, mid[1], mid[2] + oz * p * 0.45, length + 0.16, s + 0.16, p * 0.9, 0, 1, a)
  const g = new T.PlaneGeometry(length, s)
  // Repeat the board along the band at its native aspect.
  const repeat = length / (s * aspect)
  const uvs = g.getAttribute('uv')
  for (let i = 0; i < uvs.count; i++) uvs.setX(i, uvs.getX(i) * repeat)
  g.rotateY(Math.atan2(ox, oz))
  add(g, mat, [mid[0] + ox * (p + 0.005), mid[1], mid[2] + oz * (p + 0.005)], 1, 1, false)
}
