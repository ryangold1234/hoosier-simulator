// Quote feed for the Fee Lane skywalk ticker. Plain TypeScript with no
// browser or three.js imports, so the /api/ticker route and the tests can
// load it as well as the game.
//
// Sources:
// - 'simulated' (default, and what ships upstream): prices drift on their
//   own from illustrative reference levels. No network, no key.
// - 'finnhub' (fork only, opt in): delayed quotes from Finnhub's /quote
//   endpoint, fetched server side in /api/ticker. Needs TICKER_SOURCE=finnhub
//   and FINNHUB_KEY set in the deployment's environment, never in the repo.
//   Finnhub's free plan is licensed for personal use only.
// Any failure, timeout or empty answer falls back to the simulated feed,
// marked source: 'simulated', so the band never goes blank.

export type Quote = { symbol: string; price: number; changePct: number; marketTime: number }
export type Feed = { source: 'simulated' | 'finnhub'; quotes: Quote[] }

// Illustrative reference levels for the simulation. Not market data.
const reference: Record<string, number> = {
  AAPL: 230, MSFT: 445, NVDA: 140, AMZN: 210, GOOGL: 185, META: 600, TSLA: 340,
  JPM: 240, XOM: 112, UNH: 520, HD: 400, PG: 168, MA: 520, V: 310, AVGO: 230,
  COST: 920, NFLX: 880, AMD: 125, CRM: 330, ORCL: 175, BAC: 46,
}

const valid = /^[A-Z][A-Z0-9.^-]{0,9}$/

// Accept at most 30 well formed symbols from a comma list.
export function parseSymbols(list: string | null | undefined, fallback: readonly string[]) {
  const out = (list || '')
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter((s) => valid.test(s))
  return [...new Set(out.length ? out : fallback)].slice(0, 30)
}

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0) / 4294967296
}
// Smooth value noise in minutes, so every visitor sees the same prices.
function drift(symbol: string, minute: number) {
  let v = 0
  for (const [period, size] of [
    [17, 0.006],
    [83, 0.011],
    [401, 0.019],
  ]) {
    const t = minute / period,
      i = Math.floor(t),
      f = t - i,
      s = f * f * (3 - 2 * f)
    const a = hash(symbol + period + ':' + i) * 2 - 1,
      b = hash(symbol + period + ':' + (i + 1)) * 2 - 1
    v += (a + (b - a) * s) * size
  }
  return v
}

export function simulated(symbols: readonly string[], now = Date.now()): Feed {
  const minute = now / 60000
  const day = Math.floor(minute / 1440) * 1440
  return {
    source: 'simulated',
    quotes: symbols.map((symbol) => {
      const base = reference[symbol] ?? 20 + hash(symbol) * 380
      const close = base * (1 + drift(symbol, day))
      const price = base * (1 + drift(symbol, minute))
      return {
        symbol,
        price: Math.round(price * 100) / 100,
        changePct: Math.round(((price - close) / close) * 10000) / 100,
        marketTime: Math.floor(now / 1000),
      }
    }),
  }
}

type Fetch = (url: string, init?: RequestInit) => Promise<Response>

async function withTimeout<T>(ms: number, run: (signal: AbortSignal) => Promise<T>) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  try {
    return await run(ctrl.signal)
  } finally {
    clearTimeout(timer)
  }
}

// One request per symbol. Any bad symbol or error fails the whole batch,
// which then falls back to the simulation as a unit.
export async function finnhub(symbols: readonly string[], key: string, get: Fetch, timeout = 4000): Promise<Feed> {
  const quotes = await withTimeout(timeout, (signal) =>
    Promise.all(
      symbols.map(async (symbol) => {
        const res = await get(
          'https://finnhub.io/api/v1/quote?symbol=' + encodeURIComponent(symbol) + '&token=' + encodeURIComponent(key),
          { signal },
        )
        if (!res.ok) throw Error('quote ' + symbol + ' ' + res.status)
        const q = (await res.json()) as { c?: number; pc?: number; t?: number }
        if (!q.c || !q.pc) throw Error('empty quote ' + symbol)
        return {
          symbol,
          price: q.c,
          changePct: Math.round(((q.c - q.pc) / q.pc) * 10000) / 100,
          marketTime: q.t || 0,
        }
      }),
    ),
  )
  if (!quotes.length) throw Error('no quotes')
  return { source: 'finnhub', quotes }
}

export type Env = { TICKER_SOURCE?: string; FINNHUB_KEY?: string }

// Shared by /api/ticker and the tests. The flag check comes first: with the
// default configuration no network path runs at all.
export async function tickerResponse(url: string, env: Env, get: Fetch = fetch, fallback: readonly string[] = []) {
  const symbols = parseSymbols(new URL(url).searchParams.get('symbols'), fallback)
  let feed: Feed
  if (env.TICKER_SOURCE === 'finnhub' && env.FINNHUB_KEY) {
    try {
      feed = await finnhub(symbols, env.FINNHUB_KEY, get)
    } catch {
      feed = simulated(symbols)
    }
  } else feed = simulated(symbols)
  return new Response(JSON.stringify(feed), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  })
}
