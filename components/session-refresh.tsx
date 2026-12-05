'use client'

import { useEffect } from 'react'
import { refreshSession } from '@netlify/identity'

/**
 * Rendered when the server saw no valid access token but a refresh token cookie exists
 * (the 1-hour nf_jwt expired). Refreshes in the browser, then reloads so the server sees the
 * new cookie. The page is public, so on failure the visitor simply stays signed out.
 */
export function SessionRefresh() {
  useEffect(() => {
    // One attempt per tab session, so a refresh the server still rejects can't loop.
    const KEY = 'fx-session-refresh'
    if (sessionStorage.getItem(KEY)) return
    sessionStorage.setItem(KEY, '1')
    refreshSession()
      .then((token) => {
        if (token) window.location.reload()
      })
      .catch(() => {})
  }, [])
  return null
}
