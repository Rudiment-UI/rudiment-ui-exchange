'use client'

import { useState } from 'react'
import { login } from '@netlify/identity'
import { RudiButton, RudiDivider, RudiForm, RudiInput, RudiLink, RudiText } from 'rudiment-ui'
import { AuthHeader } from '@/components/auth-header'
import { GoogleButton } from '@/components/google-button'
import { PasswordField } from '@/components/password-field'
import { authMessage, emailError } from '@/lib/validation'
import { hardNavigate } from '@/lib/navigation'

export function LoginForm() {
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [pending, setPending] = useState(false)

  async function onSubmit(data: FormData) {
    const email = String(data.get('email') ?? '')
    const password = String(data.get('password') ?? '')
    const next = { email: emailError(email), password: password ? undefined : 'Please enter your password.' }
    setErrors(next)
    if (next.email || next.password) return
    setPending(true)
    try {
      await login(email.trim(), password)
      hardNavigate('/')
    } catch (error) {
      setErrors({ form: authMessage(error) })
      setPending(false)
    }
  }

  return (
    <>
      <AuthHeader title="Welcome back" subtitle="Log in to sync your favorite pairs and conversion log." />
      <RudiForm onSubmit={onSubmit} errors={errors.form ? [errors.form] : []} noValidate className="flex flex-col gap-4">
        <RudiInput
          id="email"
          name="email"
          type="email"
          label="Email Address"
          placeholder="email@example.com"
          autoComplete="email"
          errorMessage={errors.email}
        />
        <PasswordField
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          errorMessage={errors.password}
          labelAction={
            <RudiLink href="/forgot-password" variant="subtle" underline="always" className="text-preset-5">
              Forgot
            </RudiLink>
          }
        />
        <RudiButton type="submit" isLoading={pending} className="w-full">
          Login
        </RudiButton>
      </RudiForm>
      <RudiDivider spacing="lg" />
      <div className="flex flex-col gap-4">
        <RudiText noMargin align="center" className="text-preset-5 text-muted">
          Or log in with:
        </RudiText>
        <GoogleButton />
      </div>
      <RudiDivider spacing="lg" />
      <RudiText noMargin align="center" className="text-preset-5 text-muted">
        No account yet?{' '}
        <RudiLink href="/signup" className="text-ink">
          Sign Up
        </RudiLink>
      </RudiText>
    </>
  )
}
