'use client'

import { useState } from 'react'
import { requestPasswordRecovery } from '@netlify/identity'
import { RudiAlert, RudiButton, RudiForm, RudiInput, RudiLink, RudiText } from 'rudiment-ui'
import { AuthHeader } from '@/components/auth-header'
import { authMessage, emailError } from '@/lib/validation'

export function ForgotPasswordForm() {
  const [error, setError] = useState<string>()
  const [formError, setFormError] = useState<string>()
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState(false)

  async function onSubmit(data: FormData) {
    const email = String(data.get('email') ?? '').trim()
    const invalid = emailError(email)
    setError(invalid)
    setFormError(undefined)
    if (invalid) return
    setPending(true)
    try {
      await requestPasswordRecovery(email)
      setSent(true)
    } catch (err) {
      setFormError(authMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <AuthHeader
        title="Forgotten your password?"
        subtitle="Enter your email below, and we’ll send you a link to reset it."
      />
      {sent ? (
        <RudiAlert variant="success" title="Check your email">
          If an account exists for that address, a reset link is on its way.
        </RudiAlert>
      ) : (
        <RudiForm onSubmit={onSubmit} errors={formError ? [formError] : []} noValidate className="flex flex-col gap-4">
          <RudiInput
            id="email"
            name="email"
            type="email"
            label="Email Address"
            placeholder="email@example.com"
            autoComplete="email"
            errorMessage={error}
          />
          <RudiButton type="submit" isLoading={pending} className="w-full">
            Send Reset Link
          </RudiButton>
        </RudiForm>
      )}
      <RudiText noMargin align="center" className="mt-6 text-preset-5 text-muted">
        <RudiLink href="/login" className="text-ink">
          Back to login
        </RudiLink>
      </RudiText>
    </>
  )
}
