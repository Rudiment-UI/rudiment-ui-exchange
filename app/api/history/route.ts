import { isCurrency } from '@/lib/currencies'
import { getHistory } from '@/lib/rates'
import { RANGES, type Range } from '@/lib/types'

/** GET /api/history?base=USD&quote=EUR&range=1M → HistoryPoint[] (cached upstream for hours). */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const base = params.get('base')
  const quote = params.get('quote')
  const range = params.get('range') as Range | null

  if (!isCurrency(base) || !isCurrency(quote) || !range || !RANGES.includes(range)) {
    return Response.json({ error: 'Expected base, quote and range.' }, { status: 400 })
  }

  try {
    const points = await getHistory(base, quote, range)
    return Response.json(points, {
      headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' },
    })
  } catch (error) {
    console.error(error)
    return Response.json({ error: 'Rate history is unavailable right now.' }, { status: 502 })
  }
}
