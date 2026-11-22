import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState, Linking } from 'react-native'
import { ApiError } from '../../../../lib/api/client'
import {
  capturePayPalOrder,
  confirmMembership,
  getMembershipStatus,
  getPayPalOrderStatus,
  startMembership,
  startPayPalOrder,
  type CheckoutPayment,
  type CheckoutResult,
} from '../api/checkoutApi'

export type PayPalPhase = 'idle' | 'starting' | 'waiting' | 'confirming'

type Pending = { kind: 'package'; orderId: string; approveUrl: string } | { kind: 'membership'; subscriptionId: string; approveUrl: string }

const CHECK_EVERY_MS = 4000
const WAIT_FOR_MS = 20 * 60 * 1000

const SERVER_MESSAGES = new Set([
  'ONBOARDING_INCOMPLETE',
  'DIAGNOSTICS_INCOMPLETE',
  'ALREADY_PAID',
  'WRONG_PAYMENT_KIND',
  'PAYMENT_DECLINED',
  'PAYMENT_FAILED',
  'PAYMENT_NOT_FOUND',
  'PAYMENT_PROCESSING',
  'PAYMENT_UNAVAILABLE',
  'LAB_ORDER_REJECTED',
  'LAB_UNAVAILABLE',
])

/** Only PayPal's own secure pages are opened (www.paypal.com, www.sandbox.paypal.com). */
export function isPayPalPage(url: string) {
  const match = /^https:\/\/([^/?#:]+)(?:[/?#]|$)/i.exec(url)
  const host = match?.[1]?.toLowerCase() ?? ''
  return host === 'paypal.com' || host.endsWith('.paypal.com')
}

export function describePaymentError(failure: unknown) {
  if (failure instanceof ApiError) {
    if (failure.kind !== 'http') return "We couldn't reach HELIXA. Please check your connection; if you approved the payment, it is safe to try again."
    if (failure.code && SERVER_MESSAGES.has(failure.code)) return failure.message
  }
  return 'Something went wrong with the payment. Please try again.'
}

/**
 * The guest approves the payment on PayPal's own page in the phone's browser (card or PayPal account).
 * Meanwhile, and whenever the app comes back to the front, HELIXA asks the server whether PayPal has it;
 * once approved, the server takes the payment and places the orders.
 */
export function usePayPalCheckout(payment: CheckoutPayment | null, onCompleted: (result: CheckoutResult) => void) {
  const [phase, setPhase] = useState<PayPalPhase>('idle')
  const [message, setMessage] = useState<{ tone: 'error' | 'info'; text: string } | null>(null)
  const pending = useRef<Pending | null>(null)
  const busy = useRef(false)
  const waitingSince = useRef(0)
  const done = useRef(onCompleted)
  useEffect(() => {
    done.current = onCompleted
  }, [onCompleted])

  const stop = useCallback((next: PayPalPhase = 'idle') => {
    pending.current = next === 'idle' ? null : pending.current
    setPhase(next)
  }, [])

  const finish = useCallback(
    async (confirm: () => Promise<CheckoutResult>) => {
      setPhase('confirming')
      setMessage(null)
      try {
        const result = await confirm()
        pending.current = null
        setPhase('idle')
        done.current(result)
      } catch (failure) {
        pending.current = null
        setPhase('idle')
        setMessage({ tone: 'error', text: describePaymentError(failure) })
      }
    },
    [],
  )

  /** Asks the server once; moves on as soon as PayPal has the payment. */
  const check = useCallback(async () => {
    const current = pending.current
    if (!current || busy.current) return
    busy.current = true
    try {
      if (current.kind === 'package') {
        const { status } = await getPayPalOrderStatus(current.orderId)
        if (status === 'approved' || status === 'completed') return await finish(() => capturePayPalOrder(current.orderId))
        if (status === 'failed') {
          stop()
          setMessage({ tone: 'error', text: "PayPal couldn't complete that payment. Please try again." })
        }
      } else {
        const { status } = await getMembershipStatus(current.subscriptionId)
        if (status === 'active') return await finish(() => confirmMembership(current.subscriptionId))
        if (status === 'failed') {
          stop()
          setMessage({ tone: 'error', text: "PayPal couldn't start the membership. Please try again." })
        }
      }
    } catch {
      // A missed check is retried on the next tick.
    } finally {
      busy.current = false
    }
  }, [finish, stop])

  useEffect(() => {
    if (phase !== 'waiting') return
    const timer = setInterval(() => {
      if (Date.now() - waitingSince.current > WAIT_FOR_MS) {
        stop()
        setMessage({ tone: 'info', text: "We didn't hear back from PayPal. If you completed the payment, tap Pay again: you won't be charged twice." })
        return
      }
      check()
    }, CHECK_EVERY_MS)
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check()
    })
    return () => {
      clearInterval(timer)
      subscription.remove()
    }
  }, [phase, check, stop])

  const start = useCallback(async () => {
    if (!payment || phase !== 'idle') return
    setPhase('starting')
    setMessage(null)
    try {
      const next: Pending =
        payment.kind === 'membership'
          ? { kind: 'membership', ...(await startMembership()) }
          : { kind: 'package', ...(await startPayPalOrder()) }
      if (!isPayPalPage(next.approveUrl)) throw new Error('Not a PayPal page')
      pending.current = next
      waitingSince.current = Date.now()
      await Linking.openURL(next.approveUrl)
      setPhase('waiting')
    } catch (failure) {
      pending.current = null
      setPhase('idle')
      setMessage({ tone: 'error', text: describePaymentError(failure) })
    }
  }, [payment, phase])

  const reopen = useCallback(() => {
    const url = pending.current?.approveUrl
    if (url && isPayPalPage(url)) Linking.openURL(url).catch(() => undefined)
  }, [])

  const cancel = useCallback(() => {
    stop()
    setMessage({ tone: 'info', text: "Payment cancelled. You haven't been charged." })
  }, [stop])

  return { phase, message, start, check, reopen, cancel }
}
