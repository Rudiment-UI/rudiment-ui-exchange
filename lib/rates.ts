import 'server-only'
import { cacheLife } from 'next/cache'
import { CURRENCY_CODES } from './currencies'
import type { HistoryPoint, Market, Range } from './types'

const API = 'https://api.frankfurter.dev/v2'

type RateRow = { date: string; base: string; quote: string; rate: number }

async function getRows(params: Record<string, string>): Promise<RateRow[]> {
  const url = `${API}/rates?${new URLSearchParams(params)}`
  const res = await fetch(url, { headers: { accept: 'application/json' } })
  if (!res.ok) throw new Error(`Frankfurter ${res.status} for ${url}`)
  const rows: unknown = await res.json()
  if (!Array.isArray(rows)) throw new Error('Unexpected Frankfurter response')
  return rows as RateRow[]
}

const isoDay = (date: Date) => date.toISOString().slice(0, 10)
const daysAgo = (days: number) => isoDay(new Date(Date.now() - days * 86_400_000))

/**
 * Latest and previous daily rate of every app currency against USD, from one request.
 * Every pair the UI shows is a cross of two of these (see `crossRate`). Cached for hours:
 * the data is end-of-day, so this is at most one upstream call per hour.
 */
export async function getMarket(): Promise<Market> {
  'use cache'
  cacheLife('hours')

  const rows = await getRows({
    from: daysAgo(10),
    base: 'USD',
    quotes: CURRENCY_CODES.filter((code) => code !== 'USD').join(','),
  })

  const byQuote = new Map<string, RateRow[]>()
  for (const row of rows) {
    const list = byQuote.get(row.quote) ?? []
    list.push(row)
    byQuote.set(row.quote, list)
  }

  const rates: Market['rates'] = { USD: { last: 1, prev: 1, date: '' } }
  let asOf = ''
  for (const [quote, list] of byQuote) {
    list.sort((a, b) => a.date.localeCompare(b.date))
    const last = list[list.length - 1]
    const prev = list[list.length - 2] ?? last
    rates[quote] = { last: last.rate, prev: prev.rate, date: last.date }
    if (last.date > asOf) asOf = last.date
  }
  rates.USD.date = asOf
  return { asOf, rates }
}

/** How far back each range reaches, in days, and whether to downsample to weekly points. */
const RANGE: Record<Range, { days: number; group?: 'week' }> = {
  '1D': { days: 6 },
  '1W': { days: 7 },
  '1M': { days: 31 },
  '3M': { days: 92 },
  '1Y': { days: 366 },
  '5Y': { days: 1827, group: 'week' },
}

/** Daily closes for one pair. `1D` keeps the last two closes: the data is end-of-day only. */
export async function getHistory(base: string, quote: string, range: Range): Promise<HistoryPoint[]> {
  'use cache'
  cacheLife('hours')

  const { days, group } = RANGE[range]
  if (base === quote) return []
  const rows = await getRows({
    from: daysAgo(days),
    base,
    quotes: quote,
    ...(group ? { group } : {}),
  })
  const points = rows
    .filter((row) => row.quote === quote && Number.isFinite(row.rate))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((row) => ({ date: row.date, rate: row.rate }))
  return range === '1D' ? points.slice(-2) : points
}
