import { useEffect, useState } from 'react'
import { ApiError } from './api/client'
import { useCountdown } from './useCountdown'

export const CODE_LENGTH = 6

/** Where a code check stands for one address or number (`target`). */
export type CodeCheckState =
  | { status: 'idle' }
  | { status: 'sent'; target: string; sentTo: string }
  | { status: 'verified'; target: string; token: string }

export const IDLE_CHECK: CodeCheckState = { status: 'idle' }

interface CodeCheckOptions {
  /** What to confirm (a valid email or E.164 number), or null while it isn't valid yet. */
  target: string | null
  state: CodeCheckState
  onChange: (state: CodeCheckState) => void
  send: (target: string) => Promise<{ sentTo: string; resendAvailableIn: number }>
  verify: (target: string, code: string) => Promise<{ verificationToken: string }>
}

function messageFor(failure: unknown, fallback: string) {
  if (!(failure instanceof ApiError) || failure.kind !== 'http') return "We couldn't reach HELIXA. Please check your connection."
  if (failure.status === 503) return failure.message
  if (failure.status && failure.status < 500 && failure.code !== 'VALIDATION_ERROR') return failure.message
  return fallback
}

/**
 * Sending and checking a 6-digit code for an email or mobile number. The proof only counts for the
 * target it was issued for: editing the address or number puts the check back to the start.
 */
export function useCodeCheck({ target, state, onChange, send, verify }: CodeCheckOptions) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<'sending' | 'checking' | null>(null)
  const [cooldownFor, setCooldownFor] = useState<string | null>(null)
  const { remaining, restart } = useCountdown()

  useEffect(() => {
    setCode('')
    setError(null)
  }, [target])

  const verified = state.status === 'verified' && state.target === target
  const sentTo = state.status === 'sent' && state.target === target ? state.sentTo : null
  const cooldown = cooldownFor === target ? remaining : 0

  const sendCode = async () => {
    if (!target || busy || cooldown > 0) return
    setBusy('sending')
    setError(null)
    try {
      const sent = await send(target)
      setCode('')
      setCooldownFor(target)
      restart(sent.resendAvailableIn)
      onChange({ status: 'sent', target, sentTo: sent.sentTo })
    } catch (failure) {
      setError(messageFor(failure, "We couldn't send a code. Please try again."))
      if (failure instanceof ApiError && failure.retryAfter) {
        setCooldownFor(target)
        restart(failure.retryAfter)
      }
    } finally {
      setBusy(null)
    }
  }

  const enterCode = async (value: string) => {
    if (busy === 'checking') return
    const digits = value.replace(/\D/g, '').slice(0, CODE_LENGTH)
    setCode(digits)
    setError(null)
    if (digits.length < CODE_LENGTH || busy || state.status !== 'sent' || state.target !== target) return
    setBusy('checking')
    try {
      const proof = await verify(state.target, digits)
      onChange({ status: 'verified', target: state.target, token: proof.verificationToken })
    } catch (failure) {
      setError(messageFor(failure, "We couldn't check that code. Please try again."))
      setCode('')
    } finally {
      setBusy(null)
    }
  }

  return { code, error, busy, verified, sentTo, cooldown, sendCode, enterCode }
}

export type CodeCheck = ReturnType<typeof useCodeCheck>

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
