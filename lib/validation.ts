export const MIN_PASSWORD = 8

export function emailError(email: string): string | undefined {
  if (!email.trim()) return 'Please enter your email address.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Please enter a valid email address.'
}

export function passwordError(password: string): string | undefined {
  if (!password) return 'Please enter a password.'
  if (password.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters.`
}

/** Turns an Identity AuthError into copy for the form. */
export function authMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (error && typeof error === 'object' && 'status' in error) {
    const status = (error as { status?: number }).status
    if (status === 429) return 'Too many attempts. Please wait a few minutes and try again.'
  }
  const message = error instanceof Error ? error.message : ''
  if (/invalid.*(grant|credentials|password)|no user found/i.test(message)) return 'Incorrect email or password.'
  if (/email not confirmed/i.test(message)) return 'Please confirm your email address first. Check your inbox.'
  if (/already (been )?registered|already exists/i.test(message)) return 'An account with this email already exists.'
  return message || fallback
}
