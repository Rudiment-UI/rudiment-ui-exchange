'use client'

import { useState } from 'react'
import { signup } from '@netlify/identity'
import { RudiAlert, RudiButton, RudiDivider, RudiForm, RudiInput, RudiLink, RudiText } from 'rudiment-ui'
import { AuthHeader } from '@/components/auth-header'
import { GoogleButton } from '@/components/google-button'
import { PasswordField } from '@/components/password-field'
import { MIN_PASSWORD, authMessage, emailError, passwordError } from '@/lib/validation'
import { hardNavigate } from '@/lib/navigation'

export function SignupForm() {
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [pending, setPending] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  async function onSubmit(data: FormData) {
    const email = String(data.get('email') ?? '').trim()
    const password = String(data.get('password') ?? '')
    const next = { email: emailError(email), password: passwordError(password) }
    setErrors(next)
    if (next.email || next.password) return
    setPending(true)
    try {
      const user = await signup(email, password)
      // With autoconfirm off (the default) Identity emails a confirmation link instead of logging in.
      if (user.confirmedAt) hardNavigate('/')
      else setSentTo(email)
    } catch (error) {
      setErrors({ form: authMessage(error) })
    } finally {
      setPending(false)
    }
  }

  if (sentTo) {
    return (
      <>
        <AuthHeader title="Check your email" subtitle={`We sent a confirmation link to ${sentTo}.`} />
        <RudiAlert variant="info" title="Almost there">
          Open the link in that email to confirm your account. It logs you in and takes you back to the rate checker.
        </RudiAlert>
        <RudiText noMargin align="center" className="mt-6 text-preset-5 text-muted">
          Already confirmed?{' '}
          <RudiLink href="/login" className="text-ink">
            Login
          </RudiLink>
        </RudiText>
      </>
    )
  }

  return (
    <>
      <AuthHeader
        title="Create Your Account"
        subtitle="Save favorite pairs and keep a log of your conversions."
      />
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
          autoComplete="new-password"
          description={`At least ${MIN_PASSWORD} characters`}
          errorMessage={errors.password}
        />
        <RudiButton type="submit" isLoading={pending} className="w-full">
          Sign up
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
        Already have an account?{' '}
        <RudiLink href="/login" className="text-ink">
          Login
        </RudiLink>
      </RudiText>
    </>
  )
}
