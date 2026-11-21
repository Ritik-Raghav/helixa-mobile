import { api } from '../../../lib/api/client'
import type { AppSignInResponse, Credentials, MeResponse } from '../model/types'

/** POST /api/auth/app/sign-in: returns a session token for the app to keep in secure storage. */
export const signIn = (credentials: Credentials) =>
  api<AppSignInResponse>('/auth/app/sign-in', { method: 'POST', body: credentials, anonymous: true })

/** GET /api/auth/me */
export const getMe = () => api<MeResponse>('/auth/me')

/** POST /api/auth/sign-out: revokes this session on the server. */
export const signOut = () => api<void>('/auth/sign-out', { method: 'POST', body: {} })
