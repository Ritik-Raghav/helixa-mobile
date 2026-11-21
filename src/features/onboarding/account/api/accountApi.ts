import { api } from '../../../../lib/api/client'
import type { AppSignInResponse } from '../../../auth/model/types'
import type { SignUpRequest } from '../model/accountForm'

export interface SignUpOptions {
  /** Whether the mobile number must be confirmed with a texted code. */
  phoneVerification: boolean
  /** Whether the email address must be confirmed with an emailed code (sign-up and profile changes). */
  emailVerification?: boolean
}

export interface CodeSent {
  sentTo: string
  resendAvailableIn: number
  expiresInMinutes: number
}

export interface CodeVerified {
  verificationToken: string
  expiresInMinutes: number
}

/** GET /api/auth/sign-up-options: which contact details must be confirmed before sign-up. */
export const getSignUpOptions = () => api<SignUpOptions>('/auth/sign-up-options', { anonymous: true })

/** POST /api/auth/phone/send: texts a 6-digit code to the number (E.164). */
export const sendPhoneCode = (phone: string) =>
  api<CodeSent>('/auth/phone/send', { method: 'POST', body: { phone }, anonymous: true })

/** POST /api/auth/phone/verify: checks the code and returns a proof that sign-up accepts once. */
export const verifyPhoneCode = (phone: string, code: string) =>
  api<CodeVerified>('/auth/phone/verify', { method: 'POST', body: { phone, code }, anonymous: true })

/** POST /api/auth/email/send: emails a 6-digit code to the address. */
export const sendEmailCode = (email: string) =>
  api<CodeSent>('/auth/email/send', { method: 'POST', body: { email }, anonymous: true })

/** POST /api/auth/email/verify: checks the code and returns a proof that sign-up (or a profile change) accepts once. */
export const verifyEmailCode = (email: string, code: string) =>
  api<CodeVerified>('/auth/email/verify', { method: 'POST', body: { email, code }, anonymous: true })

/** POST /api/auth/app/sign-up: creates the account and returns an app session token. */
export const signUp = (body: SignUpRequest) =>
  api<AppSignInResponse>('/auth/app/sign-up', { method: 'POST', body, anonymous: true })
