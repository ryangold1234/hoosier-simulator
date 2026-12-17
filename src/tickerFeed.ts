export type Quote = { symbol: string; price: number; changePct: number; marketTime: number }
export type Feed = { source: 'simulated' | 'yahoo'; quotes: Quote[] }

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

export const tickerSymbols = Object.keys(reference)
