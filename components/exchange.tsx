'use client'

import { useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  RudiBadge,
  RudiOption,
  RudiSelect,
  RudiTab,
  RudiTabList,
  RudiTabPanel,
  RudiTabs,
  rudiToast,
} from 'rudiment-ui'
import { clearLogs, deleteLog, logConversion, setFavorite } from '@/app/actions'
import { isCurrency } from '@/lib/currencies'
import { crossRate, formatAmount, formatInput, normalizeTyped, parseAmount } from '@/lib/fx'
import type { ConversionLog, Favorite, Market, SessionUser } from '@/lib/types'
import { Converter } from './converter'
import { HistoryPanel } from './history-panel'
import { ComparePanel, FavoritesPanel, LogPanel } from './panels'

type Tab = 'history' | 'compare' | 'favorites' | 'log'
type Edited = 'send' | 'receive'

const STORE_KEY = 'fx-converter'
const DEFAULTS = { from: 'USD', to: 'EUR', text: '1,000' }

export function Exchange({
  market,
  user,
  initialFavorites,
  initialLogs,
}: {
  market: Market | null
  user: SessionUser | null
  initialFavorites: Favorite[]
  initialLogs: ConversionLog[]
}) {
  const router = useRouter()
  const [from, setFrom] = useState(DEFAULTS.from)
  const [to, setTo] = useState(DEFAULTS.to)
  const [edited, setEdited] = useState<Edited>('send')
  const [text, setText] = useState(DEFAULTS.text)
  const [tab, setTab] = useState<Tab>('history')
  const [favorites, setFavorites] = useState(initialFavorites)
  const [logs, setLogs] = useState(initialLogs)
  const [now, setNow] = useState(() => Date.now())
  const [favoritePending, startFavorite] = useTransition()
  const [logPending, startLog] = useTransition()
  const [clearing, startClear] = useTransition()

  // Restore the last pair and amount (kept in this browser), then save on every change.
  // The save waits for the restore, so it never overwrites the stored values with the defaults.
  const restored = useRef(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (restored.current) return
    restored.current = true
     
    setReady(true)
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null')
      if (saved && isCurrency(saved.from) && isCurrency(saved.to) && typeof saved.text === 'string') {
        /* eslint-disable react-hooks/set-state-in-effect */
        setFrom(saved.from)
        setTo(saved.to)
        setText(saved.text)
        setEdited(saved.edited === 'receive' ? 'receive' : 'send')
        /* eslint-enable react-hooks/set-state-in-effect */
      }
    } catch {}
  }, [])
  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ from, to, text, edited }))
    } catch {}
  }, [ready, from, to, text, edited])

  // Keeps the log's relative times ("20M") current.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])

  const quote = useMemo(() => (market && from !== to ? crossRate(market, from, to) : null), [market, from, to])
  const rate = from === to ? 1 : quote?.rate ?? null

  const typed = parseAmount(text)
  const sendAmount = edited === 'send' ? typed : typed !== null && rate ? typed / rate : null
  const receiveAmount = edited === 'receive' ? typed : typed !== null && rate !== null ? typed * rate : null
  const show = (side: Edited, amount: number | null) =>
    edited === side ? text : amount === null ? '' : formatAmount(amount).replace(/\.00$/, '')

  const pinned = (base: string, quoteCode: string) => favorites.some((f) => f.base === base && f.quote === quoteCode)

  function requireLogin(message: string) {
    rudiToast.info(message, { description: 'Log in or create an account to keep them.' })
    router.push('/login')
  }

  function togglePin(base: string, quoteCode: string) {
    if (!user) return requireLogin('Favorites are saved to your account')
    if (base === quoteCode) return rudiToast.warning('Pick two different currencies to pin a pair.')
    const next = !pinned(base, quoteCode)
    const previous = favorites
    setFavorites(next ? [{ base, quote: quoteCode, createdAt: new Date().toISOString() }, ...favorites] : favorites.filter((f) => !(f.base === base && f.quote === quoteCode)))
    startFavorite(async () => {
      const result = await setFavorite(base, quoteCode, next)
      if (result.ok) setFavorites(result.data)
      else {
        setFavorites(previous)
        rudiToast.error(result.error)
      }
    })
  }

  function log() {
    if (!user) return requireLogin('Your conversion log is saved to your account')
    if (from === to) return rudiToast.warning('Pick two different currencies to log a conversion.')
    if (!sendAmount || sendAmount <= 0) return rudiToast.warning('Enter an amount to log.')
    startLog(async () => {
      const result = await logConversion(from, to, sendAmount)
      if (!result.ok) return void rudiToast.error(result.error)
      setLogs((current) => [result.data, ...current])
      setNow(Date.now())
      rudiToast.success('Conversion logged', {
        description: `${formatAmount(result.data.amount)} ${from} → ${formatAmount(result.data.result)} ${to}`,
      })
    })
  }

  function removeLog(id: string) {
    const previous = logs
    setLogs(logs.filter((l) => l.id !== id))
    deleteLog(id).then((result) => {
      if (!result.ok) {
        setLogs(previous)
        rudiToast.error(result.error)
      }
    })
  }

  function clearAll() {
    startClear(async () => {
      const result = await clearLogs()
      if (result.ok) setLogs([])
      else rudiToast.error(result.error)
    })
  }

  function onType(side: Edited) {
    return (value: string) => {
      setEdited(side)
      setText(normalizeTyped(value))
    }
  }

  function swap() {
    // Keep the amount the user is looking at in SEND, now in the other currency.
    const keep = sendAmount
    setFrom(to)
    setTo(from)
    setEdited('send')
    if (keep !== null) setText(formatInput(Number(keep.toFixed(6))))
  }

  function selectPair(base: string, quoteCode: string) {
    setFrom(base)
    setTo(quoteCode)
    setEdited('send')
    setTab('history')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'history', label: 'History' },
    { id: 'compare', label: 'Compare' },
    { id: 'favorites', label: 'Favorites', count: favorites.length },
    { id: 'log', label: 'Log', count: logs.length },
  ]

  return (
    <div className="mx-auto flex w-full max-w-[1036px] flex-col gap-10 px-4 pt-8 pb-16 sm:px-6 sm:pt-14 lg:px-0">
      <Converter
        send={{ label: 'Send', text: show('send', sendAmount), currency: from, onText: onType('send'), onCurrency: setFrom }}
        receive={{ label: 'Receive', text: show('receive', receiveAmount), currency: to, onText: onType('receive'), onCurrency: setTo }}
        quote={from === to ? { rate: 1, prev: 1, change: 0, changePct: 0 } : quote}
        isFavorite={pinned(from, to)}
        onSwap={swap}
        onToggleFavorite={() => togglePin(from, to)}
        onLog={log}
        favoritePending={favoritePending}
        logPending={logPending}
      />

      <RudiTabs selectedKey={tab} onSelectionChange={(key) => setTab(key as Tab)} className="fx-tabs flex flex-col gap-5">
        <RudiSelect
          label="View"
          items={tabs}
          selectedKey={tab}
          onSelectionChange={(key) => key && setTab(key as Tab)}
          className="sr-only-label fx-caps sm:hidden"
        >
          {(t) => (
            <RudiOption key={t.id} textValue={t.label}>
              {t.label.toUpperCase()}
              {t.count !== undefined ? ` (${t.count})` : ''}
            </RudiOption>
          )}
        </RudiSelect>
        <RudiTabList aria-label="Rate views" className="hidden sm:flex">
          {tabs.map((t) => (
            <RudiTab
              key={t.id}
              id={t.id}
              badge={t.count !== undefined ? <RudiBadge size="sm">{t.count}</RudiBadge> : undefined}
            >
              {t.label}
            </RudiTab>
          ))}
        </RudiTabList>
        <RudiTabPanel id="history">
          <HistoryPanel base={from} quote={to} />
        </RudiTabPanel>
        <RudiTabPanel id="compare">
          <ComparePanel market={market} base={from} amount={sendAmount} isPinned={pinned} onTogglePin={togglePin} />
        </RudiTabPanel>
        <RudiTabPanel id="favorites">
          <FavoritesPanel
            market={market}
            favorites={favorites}
            signedIn={Boolean(user)}
            onTogglePin={togglePin}
            onSelect={selectPair}
          />
        </RudiTabPanel>
        <RudiTabPanel id="log">
          <LogPanel logs={logs} signedIn={Boolean(user)} now={now} onDelete={removeLog} onClear={clearAll} clearing={clearing} />
        </RudiTabPanel>
      </RudiTabs>
    </div>
  )
}
