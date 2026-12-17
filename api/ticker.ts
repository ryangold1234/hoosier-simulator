// Vercel serverless route for the skywalk ticker. Simulated by default.
// TICKER_SOURCE=finnhub with FINNHUB_KEY in the deployment environment turns
// on delayed Finnhub quotes (personal use licence, fork only). No key lives
// in the repo. See src/tickerFeed.ts.
import { tickerResponse } from '../src/tickerFeed'

declare const process: { env: Record<string, string | undefined> }

export function GET(request: Request) {
  return tickerResponse(request.url, {
    TICKER_SOURCE: process.env.TICKER_SOURCE,
    FINNHUB_KEY: process.env.FINNHUB_KEY,
  })
}
