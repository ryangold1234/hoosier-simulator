// Vercel serverless route. Only enable TICKER_SOURCE=yahoo on the fork.
import { tickerResponse } from '../src/tickerServer.js'

declare const process: { env: Record<string, string | undefined> }

export function GET(request: Request) {
  return tickerResponse(request.url, process.env)
}
