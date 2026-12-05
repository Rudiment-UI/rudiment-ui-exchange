'use client'

import { useRouter } from 'next/navigation'
import { RudiButton, RudiEmptyState, RudiIcon, RudiIconButton } from 'rudiment-ui'
import { COMPARE_COUNT, COMPARE_TARGETS, getCurrency } from '@/lib/currencies'
import { crossRate, formatAmount, formatRate, relativeTime } from '@/lib/fx'
import { ICONS } from '@/lib/icons'
import type { ConversionLog, Favorite, Market } from '@/lib/types'
import { Change } from './change'
import { Flag } from './currency-picker'

/** The bordered card that holds the Compare, Favorites and Log lists. */
function Panel({
  title,
  meta,
  action,
  children,
}: {
  title: React.ReactNode
  meta: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="rounded-xl border border-line bg-card p-4 sm:p-5">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-5">
        <h2 className="m-0 text-preset-3-medium uppercase text-ink">{title}</h2>
        <div className="flex items-center gap-4">
          <span className="text-preset-5 uppercase text-muted">{meta}</span>
          {action}
        </div>
      </header>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">{children}</ul>
    </section>
  )
}

const rowClass = 'flex items-center gap-4 rounded-lg border border-line bg-field px-4 py-3 sm:min-h-15'

function StarButton({ pinned, pair, onPress }: { pinned: boolean; pair: string; onPress: () => void }) {
  return (
    <RudiIconButton
      aria-label={pinned ? `Unpin ${pair}` : `Pin ${pair}`}
      aria-pressed={pinned}
      className="fx-star shrink-0"
      size="sm"
      onPress={onPress}
    >
      <RudiIcon icon={pinned ? ICONS.starFilled : ICONS.star} />
    </RudiIconButton>
  )
}

const Pair = ({ base, quote }: { base: string; quote: string }) => (
  <span className="inline-flex items-center gap-1.5 text-preset-4 text-ink">
    {base}
    <RudiIcon icon={ICONS.arrow} size={14} className="text-muted" aria-label="to" />
    {quote}
  </span>
)

export function ComparePanel({
  market,
  base,
  amount,
  isPinned,
  onTogglePin,
}: {
  market: Market | null
  base: string
  amount: number | null
  isPinned: (base: string, quote: string) => boolean
  onTogglePin: (base: string, quote: string) => void
}) {
  if (!amount || !market) {
    return (
      <RudiEmptyState
        title="No comparison available"
        description="Enter an amount in SEND above to see what your money is worth in other currencies."
      />
    )
  }
  const targets = COMPARE_TARGETS.filter((code) => code !== base).slice(0, COMPARE_COUNT)
  return (
    <Panel
      title={
        <>
          <span className="text-muted">Multi-currency</span> {formatAmount(amount).replace(/\.00$/, '')} from {base}
        </>
      }
      meta={`${targets.length} pairs`}
    >
      {targets.map((code) => {
        const q = crossRate(market, base, code)
        const pinned = isPinned(base, code)
        return (
          <li key={code} className={rowClass}>
            <Flag code={code} size={24} />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-preset-4 text-ink">{code}</span>
              <span className="truncate text-preset-5 text-muted">{getCurrency(code)?.name}</span>
            </div>
            <div className="flex flex-col items-end gap-1 text-right">
              <span className="text-preset-3 text-ink">{q ? formatAmount(amount * q.rate) : '—'}</span>
              <span className="text-preset-6 text-muted">@ {q ? formatRate(q.rate) : '—'}</span>
            </div>
            <StarButton pinned={pinned} pair={`${base} to ${code}`} onPress={() => onTogglePin(base, code)} />
          </li>
        )
      })}
    </Panel>
  )
}

export function FavoritesPanel({
  market,
  favorites,
  signedIn,
  onTogglePin,
  onSelect,
}: {
  market: Market | null
  favorites: Favorite[]
  signedIn: boolean
  onTogglePin: (base: string, quote: string) => void
  onSelect: (base: string, quote: string) => void
}) {
  if (!signedIn) return <SignedOutState what="pin pairs" />
  if (favorites.length === 0) {
    return (
      <RudiEmptyState
        title="No pinned pairs yet"
        description="Pin a pair to track its rate here. Tap the star icon on any conversion or comparison row."
      />
    )
  }
  return (
    <Panel title="Pinned pairs" meta={`${favorites.length} ${favorites.length === 1 ? 'favorite' : 'favorites'}`}>
      {favorites.map(({ base, quote }) => {
        const q = market ? crossRate(market, base, quote) : null
        return (
          <li key={`${base}-${quote}`} className={rowClass}>
            <button
              type="button"
              className="-m-2 flex min-w-0 flex-1 cursor-pointer items-center rounded-md border-0 bg-transparent p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
              onClick={() => onSelect(base, quote)}
              aria-label={`Show ${base} to ${quote} in the converter`}
            >
              <Pair base={base} quote={quote} />
            </button>
            <div className="flex flex-col items-end gap-1 text-right">
              <span className="text-preset-3 text-ink">{q ? formatRate(q.rate) : '—'}</span>
              {q && <Change pct={q.changePct} className="text-preset-6" iconSize={6} />}
            </div>
            <StarButton pinned pair={`${base} to ${quote}`} onPress={() => onTogglePin(base, quote)} />
          </li>
        )
      })}
    </Panel>
  )
}

export function LogPanel({
  logs,
  signedIn,
  now,
  onDelete,
  onClear,
  clearing,
}: {
  logs: ConversionLog[]
  signedIn: boolean
  now: number
  onDelete: (id: string) => void
  onClear: () => void
  clearing: boolean
}) {
  if (!signedIn) return <SignedOutState what="keep a conversion log" />
  if (logs.length === 0) {
    return (
      <RudiEmptyState
        title="No conversions logged yet"
        description="Every conversion you save with LOG CONVERSION is recorded here, privately to your account."
      />
    )
  }
  return (
    <Panel
      title="Conversion log"
      meta={`${logs.length} logged`}
      action={
        <RudiButton variant="secondary" size="sm" className="fx-caps" isLoading={clearing} onPress={onClear}>
          Clear all
        </RudiButton>
      }
    >
      {logs.map((log) => (
        <li key={log.id} className={`${rowClass} flex-wrap sm:flex-nowrap`}>
          <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-0">
            <time dateTime={log.createdAt} className="text-preset-4 text-muted sm:w-20">
              {relativeTime(log.createdAt, now)}
            </time>
            <Pair base={log.base} quote={log.quote} />
          </div>
          <div className="flex flex-col items-end gap-1 text-right sm:flex-row sm:items-center sm:gap-5">
            <span className="text-preset-3 text-ink-2">
              {formatAmount(log.amount)} <span className="sr-only">{log.base} →</span>
            </span>
            <span className="text-preset-3 text-accent-ink">
              {formatAmount(log.result)} <span className="sr-only">{log.quote}</span>
            </span>
          </div>
          <RudiIconButton
            aria-label={`Delete ${log.base} to ${log.quote} entry`}
            size="sm"
            className="shrink-0"
            onPress={() => onDelete(log.id)}
          >
            <RudiIcon icon={ICONS.trash} />
          </RudiIconButton>
        </li>
      ))}
    </Panel>
  )
}

function SignedOutState({ what }: { what: string }) {
  const router = useRouter()
  return (
    <RudiEmptyState
      title="Log in to save your pairs"
      description={`Create a free account to ${what}. Your favorites and log are stored with your account.`}
      action={
        <div className="flex gap-3">
          <RudiButton size="sm" onPress={() => router.push('/login')} className="fx-caps">
            Log in
          </RudiButton>
          <RudiButton variant="secondary" size="sm" onPress={() => router.push('/signup')} className="fx-caps">
            Sign up
          </RudiButton>
        </div>
      }
    />
  )
}
