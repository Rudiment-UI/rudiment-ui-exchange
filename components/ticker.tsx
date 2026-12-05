import { TICKER_PAIRS } from '@/lib/currencies'
import { crossRate, formatRate } from '@/lib/fx'
import type { Market } from '@/lib/types'
import { Change } from './change'

/**
 * The scrolling markets strip. The list is rendered twice so the CSS marquee loops seamlessly;
 * the copy is hidden from assistive tech. Pauses on hover/focus and with reduced motion.
 */
export function Ticker({ market }: { market: Market | null }) {
  const items = market
    ? TICKER_PAIRS.flatMap(([base, quote]) => {
        const q = crossRate(market, base, quote)
        return q ? [{ pair: `${base}/${quote}`, rate: q.rate, pct: q.changePct }] : []
      })
    : []

  const list = (hidden: boolean) => (
    <ul className="flex shrink-0" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li
          key={item.pair}
          className="flex items-center gap-3 border-r border-line px-3.5 py-3 text-preset-5 whitespace-nowrap"
        >
          <span className="text-muted">{item.pair}</span>
          <span className="text-ink">{formatRate(item.rate)}</span>
          <Change pct={item.pct} />
        </li>
      ))}
    </ul>
  )

  return (
    <section aria-label="Market rates" className="fx-ticker flex overflow-hidden border-y border-line bg-[var(--fx-ticker)]">
      <p className="z-10 flex shrink-0 items-center gap-2 bg-accent px-4 text-preset-5-medium text-on-accent">
        <span className="size-1.5 rounded-full bg-on-accent" aria-hidden="true" />
        MARKETS
      </p>
      {items.length ? (
        <div className="min-w-0 flex-1 overflow-hidden" tabIndex={0} aria-label="Market rates, daily change">
          <div className="fx-ticker__track">
            {list(false)}
            {list(true)}
          </div>
        </div>
      ) : (
        <p className="px-4 py-3 text-preset-5 text-muted">Rates are unavailable right now.</p>
      )}
    </section>
  )
}
