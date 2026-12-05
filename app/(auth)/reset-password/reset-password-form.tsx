'use client'

import { useState } from 'react'
import { updateUser } from '@netlify/identity'
import { RudiButton, RudiForm, RudiLink, RudiText } from 'rudiment-ui'
import { AuthHeader } from '@/components/auth-header'
import { PasswordField } from '@/components/password-field'
import { MIN_PASSWORD, authMessage, passwordError } from '@/lib/validation'
import { hardNavigate } from '@/lib/navigation'

/** Reached from the recovery email: the callback handler has already logged the user in. */
export function ResetPasswordForm() {
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; form?: string }>({})
  const [pending, setPending] = useState(false)

  async function onSubmit(data: FormData) {
    const password = String(data.get('password') ?? '')
    const confirm = String(data.get('confirm') ?? '')
    const next = {
      password: passwordError(password),
      confirm: confirm === password ? undefined : 'Passwords don’t match.',
    }
    setErrors(next)
    if (next.password || next.confirm) return
    setPending(true)
    try {
      await updateUser({ password })
      hardNavigate('/')
    } catch (error) {
      setErrors({
        form: authMessage(error, 'Your reset link has expired. Request a new one from the Forgot password page.'),
      })
      setPending(false)
    }
  }

  return (
    <>
      <AuthHeader title="Reset Your Password" subtitle="Choose a new password to secure your account." />
      <RudiForm onSubmit={onSubmit} errors={errors.form ? [errors.form] : []} noValidate className="flex flex-col gap-4">
        <PasswordField
          id="password"
          name="password"
          label="New Password"
          autoComplete="new-password"
          description={`At least ${MIN_PASSWORD} characters`}
          errorMessage={errors.password}
        />
        <PasswordField
          id="confirm"
          name="confirm"
          label="Confirm New Password"
          autoComplete="new-password"
          errorMessage={errors.confirm}
        />
        <RudiButton type="submit" isLoading={pending} className="w-full">
          Reset Password
        </RudiButton>
      </RudiForm>
      <RudiText noMargin align="center" className="mt-6 text-preset-5 text-muted">
        <RudiLink href="/forgot-password" className="text-ink">
          Request a new link
        </RudiLink>
      </RudiText>
    </>
  )
}
