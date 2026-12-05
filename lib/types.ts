export const RANGES = ['1D', '1W', '1M', '3M', '1Y', '5Y'] as const
export type Range = (typeof RANGES)[number]

/** Units of each currency per 1 USD: the latest daily close, the one before it, and its date. */
export type Market = {
  asOf: string
  rates: Record<string, { last: number; prev: number; date: string }>
}

export type HistoryPoint = { date: string; rate: number }

export type Favorite = { base: string; quote: string; createdAt: string }

export type ConversionLog = {
  id: string
  base: string
  quote: string
  amount: number
  result: number
  rate: number
  createdAt: string
}

export type SessionUser = { id: string; email: string }

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string }
