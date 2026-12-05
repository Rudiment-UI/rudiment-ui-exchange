'use client'

import { RudiButton, RudiHeading, RudiIcon, RudiIconButton, RudiInput } from 'rudiment-ui'
import { formatRate, type Quote } from '@/lib/fx'
import { ICONS } from '@/lib/icons'
import { CurrencyPicker } from './currency-picker'

type Side = {
  label: 'Send' | 'Receive'
  text: string
  currency: string
  onText: (text: string) => void
  onCurrency: (code: string) => void
}

function AmountBox({ side, accent }: { side: Side; accent?: boolean }) {
  return (
    <div className="fx-field-box flex min-w-0 flex-1 items-end gap-3 rounded-xl border border-line bg-field p-4 sm:p-5">
      <RudiInput
        label={side.label}
        value={side.text}
        onChange={side.onText}
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        className={`fx-amount-input min-w-0 flex-1 ${accent ? 'fx-amount-input--accent' : ''}`}
      />
      <div className="pb-0.5">
        <CurrencyPicker label={`${side.label} currency`} value={side.currency} onChange={side.onCurrency} />
      </div>
    </div>
  )
}

export function Converter({
  send,
  receive,
  quote,
  isFavorite,
  onSwap,
  onToggleFavorite,
  onLog,
  favoritePending,
  logPending,
}: {
  send: Side
  receive: Side
  quote: Quote | null
  isFavorite: boolean
  onSwap: () => void
  onToggleFavorite: () => void
  onLog: () => void
  favoritePending: boolean
  logPending: boolean
}) {
  return (
    <section aria-labelledby="check-rate" className="flex flex-col gap-4 sm:gap-5">
      <RudiHeading id="check-rate" level={1} noMargin className="text-preset-2 uppercase text-ink">
        Check the rate
      </RudiHeading>
      <div className="rounded-2xl bg-card shadow-fx">
        <div className="flex flex-col items-stretch gap-4 p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-5">
          <AmountBox side={send} />
          <RudiIconButton aria-label="Swap currencies" onPress={onSwap} size="lg" className="self-center">
            <RudiIcon icon={ICONS.swap} className="max-sm:rotate-90" />
          </RudiIconButton>
          <AmountBox side={receive} accent />
        </div>
        <div className="fx-dashed flex flex-col items-center gap-3 px-4 py-4 sm:flex-row sm:justify-between sm:px-5 sm:py-5">
          <p className="text-preset-5 text-ink" aria-live="polite">
            {quote ? `1 ${send.currency} = ${formatRate(quote.rate)} ${receive.currency}` : 'Rate unavailable'}
          </p>
          <div className="flex gap-3">
            <RudiButton
              variant="secondary"
              size="sm"
              iconBefore={isFavorite ? ICONS.starFilled : ICONS.star}
              className={`fx-caps ${isFavorite ? 'fx-btn-on' : ''}`}
              aria-pressed={isFavorite}
              isLoading={favoritePending}
              onPress={onToggleFavorite}
            >
              {isFavorite ? 'Favorited' : 'Favorite'}
            </RudiButton>
            <RudiButton
              variant="secondary"
              size="sm"
              className="fx-caps fx-btn-outline"
              isLoading={logPending}
              onPress={onLog}
            >
              Log conversion
            </RudiButton>
          </div>
        </div>
      </div>
    </section>
  )
}
