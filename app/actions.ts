'use server'

import { getUser } from '@netlify/identity'
import * as db from '@/lib/db'
import { isCurrency } from '@/lib/currencies'
import { crossRate } from '@/lib/fx'
import { getMarket } from '@/lib/rates'
import type { ActionResult, ConversionLog, Favorite } from '@/lib/types'

const SIGNED_OUT = 'Log in to save favorites and conversions.'
const MAX_AMOUNT = 1e12

async function run<T>(fn: (userId: string) => Promise<T>): Promise<ActionResult<T>> {
  const user = await getUser()
  if (!user) return { ok: false, error: SIGNED_OUT }
  try {
    return { ok: true, data: await fn(user.id) }
  } catch (error) {
    console.error(error)
    return { ok: false, error: 'Something went wrong. Please try again.' }
  }
}

function validPair(base: unknown, quote: unknown): base is string {
  return isCurrency(base) && isCurrency(quote) && base !== quote
}

/** Pins or unpins a pair and returns the user's favorites. */
export async function setFavorite(base: string, quote: string, pinned: boolean): Promise<ActionResult<Favorite[]>> {
  if (!validPair(base, quote)) return { ok: false, error: 'Choose two different currencies.' }
  return run(async (userId) => {
    if (pinned) await db.addFavorite(userId, base, quote)
    else await db.removeFavorite(userId, base, quote)
    return db.listFavorites(userId)
  })
}

/** Logs a conversion. The rate is re-read on the server, so a client can't log a made-up result. */
export async function logConversion(base: string, quote: string, amount: number): Promise<ActionResult<ConversionLog>> {
  if (!validPair(base, quote)) return { ok: false, error: 'Choose two different currencies.' }
  if (!Number.isFinite(amount) || amount <= 0 || amount > MAX_AMOUNT) {
    return { ok: false, error: 'Enter an amount greater than zero.' }
  }
  return run(async (userId) => {
    const quoteNow = crossRate(await getMarket(), base, quote)
    if (!quoteNow) throw new Error(`No rate for ${base}/${quote}`)
    return db.addLog(userId, { base, quote, amount, rate: quoteNow.rate, result: amount * quoteNow.rate })
  })
}

export async function deleteLog(id: string): Promise<ActionResult<null>> {
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, error: 'Unknown entry.' }
  return run(async (userId) => {
    await db.deleteLog(userId, id)
    return null
  })
}

export async function clearLogs(): Promise<ActionResult<null>> {
  return run(async (userId) => {
    await db.clearLogs(userId)
    return null
  })
}
