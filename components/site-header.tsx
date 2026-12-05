'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { logout } from '@netlify/identity'
import {
  RudiButton,
  RudiIcon,
  RudiIconButton,
  RudiMenu,
  RudiMenuItem,
  RudiMenuSection,
  RudiMenuTrigger,
  rudiToast,
} from 'rudiment-ui'
import { CURRENCIES } from '@/lib/currencies'
import { ICONS } from '@/lib/icons'
import { hardNavigate } from '@/lib/navigation'
import { applyTheme, DEFAULT_THEME, readStoredTheme, type ColorTheme } from '@/lib/theme'
import type { SessionUser } from '@/lib/types'
import { Logo } from './logo'

const THEME_ICON: Record<ColorTheme, string> = { light: ICONS.sun, dark: ICONS.moon, system: ICONS.system }

function ThemeMenu() {
  const [theme, setTheme] = useState<ColorTheme>(DEFAULT_THEME)
  // The boot script already applied the stored theme; this only syncs the menu's checkmark.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setTheme(readStoredTheme()), [])

  return (
    <RudiMenuTrigger>
      <RudiIconButton aria-label={`Color theme: ${theme}`} variant="ghost" size="sm">
        <RudiIcon icon={THEME_ICON[theme]} />
      </RudiIconButton>
      <RudiMenu
        aria-label="Color theme"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[theme]}
        onSelectionChange={(keys) => {
          const next = [...(keys as Set<ColorTheme>)][0]
          if (!next) return
          setTheme(next)
          applyTheme(next)
        }}
      >
        <RudiMenuItem id="dark" label="Dark" icon={ICONS.moon} />
        <RudiMenuItem id="light" label="Light" icon={ICONS.sun} />
        <RudiMenuItem id="system" label="System" icon={ICONS.system} />
      </RudiMenu>
    </RudiMenuTrigger>
  )
}

function AccountMenu({ user }: { user: SessionUser | null }) {
  const router = useRouter()
  if (!user) {
    return (
      <RudiButton variant="secondary" size="sm" iconBefore={ICONS.login} className="fx-caps" onPress={() => router.push('/login')}>
        Log in
      </RudiButton>
    )
  }
  return (
    <RudiMenuTrigger>
      <RudiIconButton aria-label="Account" variant="ghost" size="sm">
        <RudiIcon icon={ICONS.user} />
      </RudiIconButton>
      <RudiMenu
        aria-label="Account"
        onAction={async (key) => {
          if (key !== 'logout') return
          try {
            await logout()
            hardNavigate('/')
          } catch {
            rudiToast.error('Couldn’t log out. Please try again.')
          }
        }}
      >
        <RudiMenuSection title={user.email}>
          <RudiMenuItem id="logout" label="Log out" icon={ICONS.logout} />
        </RudiMenuSection>
      </RudiMenu>
    </RudiMenuTrigger>
  )
}

export function SiteHeader({ user }: { user: SessionUser | null }) {
  return (
    <header className="flex items-center justify-between gap-4 bg-[var(--fx-header)] px-4 py-3 sm:px-6 sm:py-4">
      <Logo />
      <div className="flex items-center gap-3 sm:gap-5">
        <p className="hidden text-preset-4 uppercase text-muted md:block">
          {CURRENCIES.length} currencies · EOD · Central bank data
        </p>
        <div className="flex items-center gap-1">
          <ThemeMenu />
          <AccountMenu user={user} />
        </div>
      </div>
    </header>
  )
}
