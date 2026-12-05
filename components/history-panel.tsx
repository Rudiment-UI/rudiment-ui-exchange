'use client'

import { useEffect, useId, useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { RudiEmptyState, RudiRadio, RudiRadioGroup, RudiStatCard, useChartTheme } from 'rudiment-ui'
import { formatChange, formatDay, formatPct, formatRate, trendOf } from '@/lib/fx'
import { RANGES, type HistoryPoint, type Range } from '@/lib/types'

type State = { key: string; points: HistoryPoint[] | null; error: boolean }

function useHistory(base: string, quote: string, range: Range) {
  const key = `${base}/${quote}/${range}`
  const [state, setState] = useState<State>({ key: '', points: null, error: false })

  useEffect(() => {
    if (base === quote) return
    const controller = new AbortController()
    fetch(`/api/history?${new URLSearchParams({ base, quote, range })}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((points: HistoryPoint[]) => setState({ key, points, error: false }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ key, points: null, error: Boolean(error) })
      })
    return () => controller.abort()
  }, [base, quote, range, key])

  const current = state.key === key
  return { points: current ? state.points : null, error: current && state.error, loading: !current }
}

const shortTick = (iso: string, range: Range) => {
  const d = new Date(`${iso}T00:00:00Z`)
  return range === '1Y' || range === '5Y'
    ? d.toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' })
    : d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' })
}

export function HistoryPanel({ base, quote }: { base: string; quote: string }) {
  const [range, setRange] = useState<Range>('1M')
  const { points, error, loading } = useHistory(base, quote, range)
  const chartTheme = useChartTheme()
  const gradientId = useId().replace(/:/g, '')

  const stats = useMemo(() => {
    if (!points || points.length < 2) return null
    const open = points[0].rate
    const last = points[points.length - 1].rate
    const min = Math.min(...points.map((p) => p.rate))
    const max = Math.max(...points.map((p) => p.rate))
    return { open, last, change: last - open, pct: (last / open - 1) * 100, min, max, date: points[points.length - 1].date }
  }, [points])

  if (base === quote) {
    return <RudiEmptyState title="Pick two different currencies" description="Rate history needs a pair, like USD/EUR." />
  }

  if (error || (points && points.length < 2)) {
    return (
      <RudiEmptyState
        title="No chart data available"
        description={`We couldn't load rate history for ${base}/${quote} right now. This usually clears up in a minute.`}
      />
    )
  }

  const trend = stats ? trendOf(stats.change) : 'neutral'
  const dash = '—'
  const ticks = stats ? [stats.min, (stats.min + stats.max) / 2, stats.max] : []
  const xTicks = points ? pickTicks(points.map((p) => p.date), 5) : []

  return (
    <div className="flex flex-col gap-5" aria-busy={loading}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:flex lg:gap-4">
          <Stat label="Open" value={stats ? formatRate(stats.open) : dash} />
          <Stat label="Last" value={stats ? formatRate(stats.last) : dash} />
          <Stat label="Change" tone={trend} value={stats ? formatChange(stats.change, stats.last) : dash} />
          <Stat
            label="% Change"
            tone={trend}
            value={stats ? `${trend === 'up' ? '▲ ' : trend === 'down' ? '▼ ' : ''}${formatPct(stats.pct)}` : dash}
          />
        </div>
        <RudiRadioGroup
          label="Chart range"
          orientation="horizontal"
          value={range}
          onChange={(value) => setRange(value as Range)}
          className="fx-segmented self-start lg:self-auto"
        >
          {RANGES.map((r) => (
            <RudiRadio key={r} value={r}>
              {r}
            </RudiRadio>
          ))}
        </RudiRadioGroup>
      </div>

      <figure className="m-0 rounded-xl border border-line bg-card p-4 sm:p-5">
        <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-preset-3-medium text-ink">
            {base}/{quote}
          </span>
          {stats && (
            <span className="text-preset-5 text-muted">
              {formatRate(stats.last)} · {formatDay(stats.date)} · daily close
            </span>
          )}
        </figcaption>
        <div
          className="h-[260px] sm:h-[300px]"
          role="img"
          aria-label={
            stats
              ? `${base} to ${quote} over ${range}: opened at ${formatRate(stats.open)}, last ${formatRate(stats.last)}, low ${formatRate(stats.min)}, high ${formatRate(stats.max)}.`
              : `Loading ${base} to ${quote} history`
          }
        >
          {points && stats ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={points} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--fx-chart-line)" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="var(--fx-chart-line)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke={chartTheme.gridColor} strokeDasharray="2 4" />
                <XAxis
                  dataKey="date"
                  ticks={xTicks}
                  tickFormatter={(d: string) => shortTick(d, range)}
                  tick={{ fill: chartTheme.axisColor, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickMargin={10}
                  interval="preserveStartEnd"
                />
                <YAxis
                  domain={[stats.min, stats.max]}
                  ticks={ticks}
                  tickFormatter={(v: number) => formatRate(v)}
                  tick={{ fill: chartTheme.axisColor, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  orientation="left"
                />
                <Tooltip
                  cursor={{ stroke: chartTheme.axisColor, strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    const p = payload?.[0]?.payload as HistoryPoint | undefined
                    if (!active || !p) return null
                    return (
                      <div className="fx-tooltip">
                        <div className="text-muted">{formatDay(p.date, true)}</div>
                        <div className="text-preset-4 text-ink">
                          1 {base} = {formatRate(p.rate)} {quote}
                        </div>
                      </div>
                    )
                  }}
                />
                <Area
                  type="linear"
                  dataKey="rate"
                  stroke="var(--fx-chart-line)"
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  isAnimationActive={false}
                  activeDot={{ r: 4, fill: 'var(--fx-chart-line)', stroke: 'var(--fx-card)', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full animate-pulse rounded-lg bg-field" />
          )}
        </div>
      </figure>
    </div>
  )
}

/** RudiStatCard has a closed prop interface, so the up/down color is set on a wrapper. */
function Stat({ label, value, tone }: { label: string; value: string; tone?: 'up' | 'down' | 'neutral' }) {
  return (
    <div className="fx-stat lg:w-35" data-tone={tone}>
      <RudiStatCard label={label} value={value} className="h-full" />
    </div>
  )
}

/** Up to `count` evenly spaced labels, always including the first and last. */
function pickTicks(dates: string[], count: number): string[] {
  if (dates.length <= count) return dates
  const step = (dates.length - 1) / (count - 1)
  return Array.from({ length: count }, (_, i) => dates[Math.round(i * step)])
}
