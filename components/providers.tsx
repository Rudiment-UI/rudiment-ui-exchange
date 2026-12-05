'use client'

import { useRouter } from 'next/navigation'
import { RudiRouterProvider, RudiToastRegion, registerRudiIcons } from 'rudiment-ui'
import icons from '@/app/rudiment-icons.json'
import { AuthCallbackHandler } from './auth-callback-handler'

registerRudiIcons(icons)

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  return (
    <RudiRouterProvider navigate={router.push}>
      <AuthCallbackHandler>{children}</AuthCallbackHandler>
      <RudiToastRegion placement="bottom-end" />
    </RudiRouterProvider>
  )
}
