import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { getUser } from '@netlify/identity'
import { Exchange } from '@/components/exchange'
import { SessionRefresh } from '@/components/session-refresh'
import { SiteHeader } from '@/components/site-header'
import { Ticker } from '@/components/ticker'
import { listFavorites, listLogs } from '@/lib/db'
import { getMarket } from '@/lib/rates'
import type { Market } from '@/lib/types'

export default function Home() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Page />
    </Suspense>
  )
}

async function Page() {
  const [market, user, cookieStore] = await Promise.all([
    getMarket().catch((error): Market | null => {
      console.error(error)
      return null
    }),
    getUser(),
    cookies(),
  ])

  const [favorites, logs] = user
    ? await Promise.all([listFavorites(user.id), listLogs(user.id)]).catch((error) => {
        console.error(error)
        return [[], []] as const
      })
    : [[], []]

  const sessionUser = user ? { id: user.id, email: user.email ?? '' } : null

  return (
    <>
      {/* An expired access token with a refresh token: refresh in the browser and reload signed in. */}
      {!user && cookieStore.has('nf_refresh') && <SessionRefresh />}
      <SiteHeader user={sessionUser} />
      <Ticker market={market} />
      <main id="main">
        <Exchange market={market} user={sessionUser} initialFavorites={[...favorites]} initialLogs={[...logs]} />
      </main>
    </>
  )
}

function Skeleton() {
  return (
    <div aria-busy="true" aria-label="Loading rates">
      <div className="h-[66px] bg-[var(--fx-header)]" />
      <div className="h-[42px] border-y border-line bg-[var(--fx-ticker)]" />
      <div className="mx-auto flex max-w-[1036px] flex-col gap-5 px-4 pt-14 lg:px-0">
        <div className="h-6 w-48 rounded bg-card" />
        <div className="h-[220px] animate-pulse rounded-2xl bg-card" />
      </div>
    </div>
  )
}
