// Skywalk ticker feed: flag gating, quote parsing, cache headers and the
// simulated fallback. Network is mocked, nothing leaves the machine.
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { simulated, parseSymbols } = await server.ssrLoadModule('/src/tickerFeed.ts')
  const { tickerResponse } = await server.ssrLoadModule('/src/tickerServer.ts')
  const url = 'https://example.test/api/ticker?symbols=AAPL,MSFT'
  const read = async (res) => [res.headers.get('cache-control'), await res.json()]
  let calls = 0
  const never = async () => {
    calls++
    throw Error('should not fetch')
  }

  // Default: simulated, and no network path runs.
  let [cache, feed] = await read(await tickerResponse(url, {}, never))
  assert.equal(calls, 0)
  assert.equal(cache, 'public, s-maxage=60, stale-while-revalidate=300')
  assert.equal(feed.source, 'simulated')
  assert.deepEqual(feed.quotes.map((q) => q.symbol), ['AAPL', 'MSFT'])
  for (const q of feed.quotes) assert.ok(q.price > 0 && Number.isFinite(q.changePct) && q.marketTime > 0)
  ;[, feed] = await read(await tickerResponse('https://example.test/api/ticker', {}, never))
  assert.equal(feed.quotes.length, 21)
  // Live quotes with a mocked sample payload, one request per symbol.
  const seen = []
  const sample = async (u, init) => {
    assert.match(init.headers['User-Agent'], /Mozilla/)
    const symbol = ['AAPL', 'MSFT'][seen.length]
    assert.equal(u, 'https://query1.finance.yahoo.com/v8/finance/chart/' + symbol + '?interval=1m&range=1d')
    seen.push(u)
    const [regularMarketPrice, chartPreviousClose] = symbol === 'AAPL' ? [231.5, 229] : [440, 445]
    const meta = { regularMarketPrice, chartPreviousClose, regularMarketTime: 1797460000 }
    return Response.json({ chart: { result: [{ meta }] } })
  }
  ;[, feed] = await read(await tickerResponse(url, { TICKER_SOURCE: 'yahoo' }, sample))
  assert.equal(seen.length, 2)
  assert.equal(feed.source, 'yahoo')
  assert.deepEqual(feed.quotes, [
    { symbol: 'AAPL', price: 231.5, changePct: 1.09, marketTime: 1797460000 },
    { symbol: 'MSFT', price: 440, changePct: -1.12, marketTime: 1797460000 },
  ])

  // Failures fall back to the simulation: thrown errors, HTTP errors,
  // empty quotes and a request that outlasts the 4 second timeout.
  const failures = {
    thrown: async () => {
      throw Error('network down')
    },
    status: async () => new Response('busy', { status: 429 }),
    empty: async () => Response.json({ chart: { result: [] } }),
    slow: (u, init) =>
      new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(Error('aborted')))),
  }
  for (const [name, get] of Object.entries(failures)) {
    const start = Date.now()
    ;[, feed] = await read(await tickerResponse(url, { TICKER_SOURCE: 'yahoo' }, get))
    assert.equal(feed.source, 'simulated', name)
    assert.equal(feed.quotes.length, 2, name)
    if (name === 'slow') assert.ok(Date.now() - start < 5500, 'timeout too slow')
  }

  // Symbol list hygiene and stable simulation across visitors.
  assert.deepEqual(parseSymbols('aapl, brk.b,<x>,,MSFT', ['SPY']), ['AAPL', 'BRK.B', 'MSFT'])
  assert.deepEqual(parseSymbols('', ['SPY']), ['SPY'])
  const t = 1797460000000
  assert.deepEqual(simulated(['NVDA'], t), simulated(['NVDA'], t + 1))
  assert.notDeepEqual(simulated(['NVDA'], t).quotes[0].price, simulated(['NVDA'], t + 3600000).quotes[0].price)
  console.log('Ticker · simulated default, mocked live quotes, 4 fallbacks, cache headers')
} finally {
  await server.close()
}
