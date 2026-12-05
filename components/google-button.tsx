'use client'

import { oauthLogin } from '@netlify/identity'
import { RudiButton } from 'rudiment-ui'
import { ICONS } from '@/lib/icons'

export function GoogleButton() {
  return (
    <RudiButton variant="secondary" iconBefore={ICONS.google} className="w-full" onPress={() => oauthLogin('google')}>
      Google
    </RudiButton>
  )
}
