// Scrolling stock ticker on the Fee Lane skywalk between Godfrey and Hodge.
// Placement is a best guess: Ryan reports tickers in or on the bridge, but
// the exact band has not been photographed yet. To move it, change TICKER
// below. Nothing else depends on these numbers.
//
// Prices come from /api/ticker every 60 s (src/tickerFeed.ts). By default
// that is a simulated feed: real symbols, illustrative prices that drift.
// A fork deployment can set TICKER_SOURCE=finnhub and FINNHUB_KEY to show
// delayed Finnhub quotes instead (personal use licence, fork only). If the
// route is missing or fails, the game simulates locally, so the band never
// goes blank. The art is drawn here, no photo is used.
import * as T from 'three/webgpu'
import { texture, time, uv, vec2 } from 'three/tsl'
import { atlasContext } from './atlas'
import { add, box, material, type Point } from './builder'
import { simulated, type Quote } from './tickerFeed'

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
  // Symbols shown, in order. Sent to /api/ticker, which accepts up to 30.
  symbols: ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'META', 'TSLA', 'JPM', 'XOM', 'UNH', 'HD',
    'PG', 'MA', 'V', 'AVGO', 'COST', 'NFLX', 'AMD', 'CRM', 'ORCL', 'BAC'],
  // Seconds between refreshes. Never lower than 60: the route is cached for
  // 60 s at the edge, so polling faster gains nothing.
  refresh: 60,
}

const W = 4096,
  H = 64

function draw(c: CanvasRenderingContext2D, quotes: Quote[]) {
  c.fillStyle = '#050607'
  c.fillRect(0, 0, W, H)
  c.textBaseline = 'middle'
  let x = 30
  for (let i = 0; quotes.length && x < W - 40; i++) {
    const { symbol, price, changePct } = quotes[i % quotes.length]
    const up = changePct >= 0
    c.font = 'bold 40px Arial'
    c.fillStyle = '#f2ead2'
    c.fillText(symbol, x, 33)
    x += c.measureText(symbol).width + 16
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
    const d = (up ? '+' : '') + changePct.toFixed(2) + '%'
    c.fillText(d, x, 33)
    x += c.measureText(d).width + 70
  }
  // Fine LED pitch so the band reads as a matrix from the sidewalk.
  c.fillStyle = '#00000059'
  for (let i = 0; i < H; i += 4) c.fillRect(0, i, W, 1)
  for (let i = 0; i < W; i += 4) c.fillRect(i, 0, 1, H)
}

function board() {
  const canvas = document.createElement('canvas')
  const c = atlasContext(canvas, W, H, 8192)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = T.RepeatWrapping
  map.anisotropy = 8
  const show = (quotes: Quote[]) => {
    if (!quotes.length) return
    draw(c, quotes)
    map.needsUpdate = true
  }
  show(simulated(TICKER.symbols).quotes)
  // Poll the route; anything unusable keeps the band on the local simulation.
  const poll = async () => {
    let quotes: Quote[] = []
    try {
      const res = await fetch('/api/ticker?symbols=' + TICKER.symbols.join(','))
      if (res.ok && res.headers.get('content-type')?.includes('json')) quotes = (await res.json()).quotes ?? []
    } catch {}
    show(quotes.length ? quotes : simulated(TICKER.symbols).quotes)
  }
  poll()
  setInterval(poll, Math.max(60, TICKER.refresh) * 1000)
  return { map, aspect: W / H }
}

let shared: { mat: T.MeshStandardNodeMaterial; aspect: number } | undefined
// The Hodge interior (hodge.ts) mounts the same scrolling board in its own scene.
export function led() {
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
