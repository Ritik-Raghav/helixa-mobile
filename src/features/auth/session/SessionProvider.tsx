import React, { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ApiError, setSessionToken, setUnauthorisedHandler } from '../../../lib/api/client'
import { resetUnread } from '../../messages/state/unread'
import { resetProfile } from '../../profile/state/profileStore'
import { signUp as signUpRequest } from '../../onboarding/account/api/accountApi'
import type { SignUpRequest } from '../../onboarding/account/model/accountForm'
import { getMe, signIn as signInRequest, signOut as signOutRequest } from '../api/authApi'
import type { AppSignInResponse, AuthUser, Credentials, Onboarding } from '../model/types'
import { SessionContext, type Session } from './SessionContext'
import { clearToken, readToken, saveToken } from './tokenStore'

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ status: 'loading' })

  const forget = useCallback(async () => {
    setSessionToken(null)
    resetUnread()
    resetProfile()
    await clearToken()
    setSession({ status: 'signed-out' })
  }, [])

  useEffect(() => {
    setUnauthorisedHandler(forget)
    return () => setUnauthorisedHandler(null)
  }, [forget])

  // Bumped by `retry` to check a saved session again.
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const token = await readToken()
      if (!token) return !cancelled && setSession({ status: 'signed-out' })
      setSessionToken(token)
      try {
        const me = await getMe()
        if (!cancelled) setSession({ status: 'signed-in', ...me })
      } catch (error) {
        if (cancelled) return
        // Only a session the server refused signs the guest out; a dropped connection must not.
        if (error instanceof ApiError && error.status === 401) await forget()
        else setSession({ status: 'unreachable' })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [forget, attempt])

  const retry = useCallback(() => {
    setSession({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  const start = useCallback(async (result: AppSignInResponse) => {
    await saveToken(result.token)
    setSessionToken(result.token)
    setSession({ status: 'signed-in', user: result.user, onboarding: result.onboarding })
  }, [])

  const signIn = useCallback(
    async ({ email, password }: Credentials) => start(await signInRequest({ email: email.trim().toLowerCase(), password })),
    [start],
  )

  const signUp = useCallback(async (request: SignUpRequest) => start(await signUpRequest(request)), [start])

  const signOut = useCallback(async () => {
    await signOutRequest().catch(() => undefined)
    await forget()
  }, [forget])

  const applyProgress = useCallback(({ user, onboarding }: { user: AuthUser; onboarding: Onboarding }) => {
    setSession((current) => (current.status === 'signed-in' ? { status: 'signed-in', user, onboarding } : current))
  }, [])

  const value = useMemo(
    () => ({ session, signIn, signUp, signOut, applyProgress, retry }),
    [session, signIn, signUp, signOut, applyProgress, retry],
  )
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
