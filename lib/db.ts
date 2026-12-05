import 'server-only'
import { getDatabase } from '@netlify/database'
import type { ConversionLog, Favorite } from './types'

const db = () => getDatabase()
const iso = (value: Date | string) => new Date(value).toISOString()

/** Most recent first, so a newly pinned pair appears at the top of the list. */
export async function listFavorites(userId: string): Promise<Favorite[]> {
  const rows = await db().sql<{ base: string; quote: string; created_at: Date | string }>`
    SELECT base, quote, created_at FROM favorites
    WHERE user_id = ${userId}
    ORDER BY created_at DESC`
  return rows.map((r) => ({ base: r.base, quote: r.quote, createdAt: iso(r.created_at) }))
}

export async function addFavorite(userId: string, base: string, quote: string): Promise<void> {
  await db().sql`
    INSERT INTO favorites (user_id, base, quote) VALUES (${userId}, ${base}, ${quote})
    ON CONFLICT DO NOTHING`
}

export async function removeFavorite(userId: string, base: string, quote: string): Promise<void> {
  await db().sql`DELETE FROM favorites WHERE user_id = ${userId} AND base = ${base} AND quote = ${quote}`
}

type LogRow = {
  id: string
  base: string
  quote: string
  amount: string | number
  result: string | number
  rate: string | number
  created_at: Date | string
}

const toLog = (r: LogRow): ConversionLog => ({
  id: r.id,
  base: r.base,
  quote: r.quote,
  amount: Number(r.amount),
  result: Number(r.result),
  rate: Number(r.rate),
  createdAt: iso(r.created_at),
})

/** The log is capped at the 100 newest entries per user on read. */
export async function listLogs(userId: string): Promise<ConversionLog[]> {
  const rows = await db().sql<LogRow>`
    SELECT id, base, quote, amount, result, rate, created_at FROM conversion_logs
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
    LIMIT 100`
  return rows.map(toLog)
}

export async function addLog(
  userId: string,
  entry: { base: string; quote: string; amount: number; result: number; rate: number },
): Promise<ConversionLog> {
  const [row] = await db().sql<LogRow>`
    INSERT INTO conversion_logs (user_id, base, quote, amount, result, rate)
    VALUES (${userId}, ${entry.base}, ${entry.quote}, ${entry.amount}, ${entry.result}, ${entry.rate})
    RETURNING id, base, quote, amount, result, rate, created_at`
  return toLog(row)
}

export async function deleteLog(userId: string, id: string): Promise<void> {
  await db().sql`DELETE FROM conversion_logs WHERE id = ${id} AND user_id = ${userId}`
}

export async function clearLogs(userId: string): Promise<void> {
  await db().sql`DELETE FROM conversion_logs WHERE user_id = ${userId}`
}
