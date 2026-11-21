import { createContext, useContext } from 'react'
import type { SignUpRequest } from '../../onboarding/account/model/accountForm'
import type { AuthUser, Credentials, Onboarding } from '../model/types'

export type Session =
  | { status: 'loading' }
  /** A saved session couldn't be checked (no connection, server busy). The guest stays signed in; `retry` checks again. */
  | { status: 'unreachable' }
  | { status: 'signed-out' }
  | { status: 'signed-in'; user: AuthUser; onboarding: Onboarding }

export interface SessionValue {
  session: Session
  signIn: (credentials: Credentials) => Promise<void>
  signUp: (request: SignUpRequest) => Promise<void>
  signOut: () => Promise<void>
  /** Checks the saved session again after `unreachable`. */
  retry: () => void
  /** Applies `{ user, onboarding }` returned by an onboarding endpoint. */
  applyProgress: (progress: { user: AuthUser; onboarding: Onboarding }) => void
}

export const SessionContext = createContext<SessionValue | null>(null)

export function useSession(): SessionValue {
  const value = useContext(SessionContext)
  if (!value) throw new Error('useSession must be used inside SessionProvider')
  return value
}
