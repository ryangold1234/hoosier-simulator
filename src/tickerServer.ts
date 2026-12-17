// Fork only. Yahoo Finance's unofficial chart quotes may be delayed.
import { parseSymbols, simulated, tickerSymbols, type Feed } from './tickerFeed.js'

type Fetch = (url: string, init?: RequestInit) => Promise<Response>

async function withTimeout<T>(ms: number, run: (signal: AbortSignal) => Promise<T>) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), ms)
  try {
    return await run(ctrl.signal)
  } finally {
    clearTimeout(timer)
    ctrl.abort()
  }
}

// One request per symbol. Any bad symbol or error fails the whole batch,
// which then falls back to the simulation as a unit.
export async function yahoo(symbols: readonly string[], get: Fetch, timeout = 4000): Promise<Feed> {
  const quotes = await withTimeout(timeout, (signal) =>
    Promise.all(
      symbols.map(async (symbol) => {
        const res = await get(
          'https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(symbol) + '?interval=1m&range=1d',
          { signal, headers: { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36' } },
        )
        if (!res.ok) throw Error('quote ' + symbol + ' ' + res.status)
        const { regularMarketPrice: price, chartPreviousClose: close, regularMarketTime: marketTime } =
          (await res.json()).chart.result[0].meta
        if (![price, close, marketTime].every(n => Number.isFinite(n) && n > 0)) throw Error('empty quote ' + symbol)
        const changePct = Math.round(((price - close) / close) * 10000) / 100
        if (!Number.isFinite(changePct)) throw Error('invalid change')
        return { symbol, price, changePct, marketTime }
      }),
    ),
  )
  if (!quotes.length) throw Error('no quotes')
  return { source: 'yahoo', quotes }
}

export type Env = { TICKER_SOURCE?: string }

// Shared by /api/ticker and the tests. The flag check comes first: with the
// default configuration no network path runs at all.
export async function tickerResponse(url: string, env: Env, get: Fetch = fetch, fallback: readonly string[] = tickerSymbols) {
  const symbols = parseSymbols(new URL(url).searchParams.get('symbols'), fallback)
  let feed: Feed
  if (env.TICKER_SOURCE === 'yahoo') {
    try {
      feed = await yahoo(symbols, get)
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
