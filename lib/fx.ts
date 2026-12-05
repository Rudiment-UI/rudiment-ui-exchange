import type { Market } from './types'

export type Quote = { rate: number; prev: number; change: number; changePct: number }

/** Rate for 1 `base` in `quote`, crossed through USD, with the day-over-day change. */
export function crossRate(market: Market, base: string, quote: string): Quote | null {
  const b = market.rates[base]
  const q = market.rates[quote]
  if (!b || !q) return null
  const rate = q.last / b.last
  const prev = q.prev / b.prev
  return { rate, prev, change: rate - prev, changePct: prev ? (rate / prev - 1) * 100 : 0 }
}

const fmt = (options: Intl.NumberFormatOptions) => new Intl.NumberFormat('en-US', options)
const sig5 = fmt({ minimumSignificantDigits: 5, maximumSignificantDigits: 5 })
const fixed4 = fmt({ minimumFractionDigits: 4, maximumFractionDigits: 4 })
const money2 = fmt({ minimumFractionDigits: 2, maximumFractionDigits: 2 })
const money0 = fmt({ maximumFractionDigits: 0 })
const plain = fmt({ maximumFractionDigits: 6 })

/** Rates: four decimals below 1 (0.8530), five significant digits above (157.91, 1.3815). */
export function formatRate(rate: number): string {
  if (!Number.isFinite(rate)) return '—'
  return Math.abs(rate) < 1 ? fixed4.format(rate) : sig5.format(rate)
}

/** Converted amounts: two decimals, none from 100,000 up (157,910). */
export function formatAmount(amount: number): string {
  if (!Number.isFinite(amount)) return '—'
  return Math.abs(amount) >= 100_000 ? money0.format(amount) : money2.format(amount)
}

/** A typed amount, grouped but not padded: 1000 → "1,000", 12.5 → "12.5". */
export const formatInput = (amount: number) => plain.format(amount)

const sign = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '+')

/** "+0.0014": the change at the precision its rate is shown with. */
export function formatChange(change: number, rate: number): string {
  const digits = Math.abs(rate) < 1 ? 4 : Math.max(0, 4 - Math.floor(Math.log10(Math.abs(rate))))
  return `${sign(change)}${Math.abs(change).toFixed(digits)}`
}

export const formatPct = (pct: number) => `${sign(pct)}${Math.abs(pct).toFixed(2)}%`

export const trendOf = (n: number): 'up' | 'down' | 'neutral' => (n > 0 ? 'up' : n < 0 ? 'down' : 'neutral')

/**
 * Parses what the user typed in an amount field: digits, one decimal point, grouping commas.
 * Returns null for an empty or unusable value.
 */
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/,/g, '').trim()
  if (!cleaned || !/^\d*\.?\d*$/.test(cleaned) || cleaned === '.') return null
  const value = Number(cleaned)
  return Number.isFinite(value) ? value : null
}

/** Keeps typing natural: strips anything but digits and one point, then regroups the integer part. */
export function normalizeTyped(text: string): string {
  let cleaned = text.replace(/[^\d.]/g, '')
  const dot = cleaned.indexOf('.')
  if (dot !== -1) cleaned = cleaned.slice(0, dot + 1) + cleaned.slice(dot + 1).replace(/\./g, '')
  const [int, frac] = cleaned.split('.')
  const grouped = int.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return frac === undefined ? grouped : `${grouped || '0'}.${frac.slice(0, 6)}`
}

/** "20M", "1H", "13 May": the log's compact relative time. */
export function relativeTime(iso: string, now = Date.now()): string {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000)
  if (minutes < 1) return 'NOW'
  if (minutes < 60) return `${minutes}M`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}H`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/** "DEC 05" from "2026-12-05", in UTC so the server and browser agree. */
export function formatDay(iso: string, withYear = false): string {
  const date = new Date(`${iso}T00:00:00Z`)
  return date
    .toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: withYear ? 'numeric' : undefined, timeZone: 'UTC' })
    .toUpperCase()
}
