'use client'

import { useEffect, useState } from 'react'
import { handleAuthCallback } from '@netlify/identity'
import { RudiText } from 'rudiment-ui'

const AUTH_HASH = /^#(confirmation_token|recovery_token|invite_token|email_change_token|access_token)=/

/**
 * Finishes Identity flows that land on any page with a token in the URL hash:
 * email confirmation and Google sign-in log the user in; recovery goes to the reset form.
 */
export function AuthCallbackHandler({ children }: { children: React.ReactNode }) {
  const [processing, setProcessing] = useState(
    () => typeof window !== 'undefined' && AUTH_HASH.test(window.location.hash),
  )
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!AUTH_HASH.test(window.location.hash)) return
    handleAuthCallback()
      .then((result) => {
        if (!result) return setProcessing(false)
        window.location.href = result.type === 'recovery' ? '/reset-password' : '/'
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'That link is invalid or has expired.')
        setProcessing(false)
      })
  }, [])

  if (processing) {
    return (
      <div className="grid min-h-dvh place-items-center bg-page">
        <RudiText>Signing you in…</RudiText>
      </div>
    )
  }
  return (
    <>
      {error && (
        <div role="alert" className="bg-down px-4 py-2 text-center text-preset-5 text-white">
          {error}
        </div>
      )}
      {children}
    </>
  )
}
