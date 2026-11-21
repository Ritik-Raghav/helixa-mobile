import type { Credentials } from './types'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface CredentialErrors {
  email?: string
  password?: string
}

export function validateCredentials({ email, password }: Credentials): CredentialErrors {
  return {
    email: EMAIL_PATTERN.test(email.trim()) ? undefined : 'Please enter a valid email address.',
    password: password ? undefined : 'Please enter your password.',
  }
}

export const hasErrors = (errors: CredentialErrors) => Boolean(errors.email || errors.password)
