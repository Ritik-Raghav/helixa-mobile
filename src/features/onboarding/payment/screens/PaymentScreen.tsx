import React, { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react'
import { BackHandler, ScrollView, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowRight, Lock, RotateCcw } from 'lucide-react-native'
import { Alert } from '../../../../components/ui/Alert'
import { Button } from '../../../../components/ui/Button'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../../components/ui/SkeletonCard'
import { ApiError } from '../../../../lib/api/client'
import type { RootScreenProps } from '../../../../navigation/types'
import { colors, space } from '../../../../theme/tokens'
import { getMe } from '../../../auth/api/authApi'
import { useSession } from '../../../auth/session/SessionContext'
import type { ProgressResponse } from '../../api/types'
import { OnboardingHeader } from '../../components/OnboardingHeader'
import { STEP_FOOTER_HEIGHT, StepFooter } from '../../components/StepFooter'
import { StepIntro } from '../../components/StepIntro'
import { completeCheckout, getCheckout, type Checkout, type CheckoutResult } from '../api/checkoutApi'
import { CheckoutComplete } from '../components/CheckoutComplete'
import { OrderSummary } from '../components/OrderSummary'
import { PaymentPanel } from '../components/PaymentPanel'
import { usePayPalCheckout } from '../hooks/usePayPalCheckout'
import { formatMoney } from '../model/money'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: Checkout }

const MESSAGE_FROM_SERVER = new Set([
  'PAYMENT_REQUIRED',
  'ONBOARDING_INCOMPLETE',
  'DIAGNOSTICS_INCOMPLETE',
  'LAB_ORDER_REJECTED',
  'LAB_UNAVAILABLE',
])

function describeError(failure: unknown): string {
  if (failure instanceof ApiError) {
    if (failure.kind !== 'http') return "We couldn't reach HELIXA. Please check your connection and try again."
    if (failure.status === 401) return 'Your session has ended. Please sign in again to continue.'
    if (failure.code && MESSAGE_FROM_SERVER.has(failure.code)) return failure.message
  }
  return 'Something went wrong while placing your orders. Please try again.'
}

/** G11: review the package, pay on PayPal's page (when payment is on), and place the orders. */
export function PaymentScreen({ navigation }: RootScreenProps<'Payment'>) {
  const insets = useSafeAreaInsets()
  const { session, signOut, applyProgress } = useSession()
  const inclusion = session.status === 'signed-in' && session.user.route === 'non-voyage' ? 'membership' : 'package'
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState<ProgressResponse | null>(null)
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)

  // Errors sit below the order; bring them into view so a failed confirm never looks like nothing happened.
  useEffect(() => {
    if (error) scrollRef.current?.scrollToEnd({ animated: true })
  }, [error])

  useEffect(() => {
    let active = true
    getCheckout()
      .then((data) => active && setState({ status: 'ready', data }))
      .catch((failure: unknown) => active && setState({ status: 'error', message: describeError(failure) }))
    return () => {
      active = false
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  const paid = useCallback(({ checkout, ...next }: CheckoutResult) => {
    setProgress(next)
    setState({ status: 'ready', data: checkout })
  }, [])
  const payment = state.status === 'ready' ? state.data.payment : null
  const paypal = usePayPalCheckout(payment, paid)

  const confirm = async () => {
    if (submitting) return
    setSubmitting(true)
    setError(null)
    try {
      paid(await completeCheckout())
    } catch (failure) {
      setError(describeError(failure))
    } finally {
      setSubmitting(false)
    }
  }

  // Moving on is the guest's choice, so the confirmation stays on screen until they tap.
  const goToDashboard = async () => {
    setError(null)
    if (progress) return applyProgress(progress)
    try {
      applyProgress(await getMe())
    } catch {
      setError("We couldn't reach HELIXA. Please check your connection and try again.")
    }
  }

  const completed = state.status === 'ready' && state.data.completed

  // After checkout the diagnostics are locked, so Back moves on rather than returning to them.
  useEffect(() => {
    if (!completed && !submitting) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (completed) goToDashboard()
      return true
    })
    return () => subscription.remove()
  })

  if (completed) {
    return <CheckoutComplete checkout={state.data} error={error} onContinue={goToDashboard} />
  }

  const ready = state.status === 'ready' && Boolean(state.data.bloodTest && state.data.ring)
  const busy = submitting || paypal.phase !== 'idle'
  const price = payment ? formatMoney(payment.product.amountMinor, payment.product.currency) : null

  const mainAction = () => {
    if (!payment || payment.status === 'paid') {
      return (
        <Button
          onPress={confirm}
          disabled={!ready}
          loading={submitting}
          style={styles.confirm}
          iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}
          accessibilityHint="Places your blood test and ring orders"
        >
          {payment ? 'Finish setup' : 'Confirm and pay'}
        </Button>
      )
    }
    if (paypal.phase === 'waiting') {
      return (
        <Button onPress={paypal.check} style={styles.confirm} iconEnd={<RotateCcw size={15} color={colors.textOnTeal} />}>
          Check payment
        </Button>
      )
    }
    return (
      <Button
        onPress={paypal.start}
        disabled={!ready || payment.status === 'processing'}
        loading={paypal.phase === 'starting' || paypal.phase === 'confirming'}
        style={styles.confirm}
        iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}
        accessibilityHint="Opens PayPal's secure page to pay"
      >
        {payment.kind === 'membership' ? `Subscribe · ${price}/month` : `Pay ${price} with PayPal`}
      </Button>
    )
  }

  return (
    <View style={styles.screen}>
      <OnboardingHeader step="payment" progress={ready ? 0.5 : 0.15} actionLabel="Sign out" onAction={signOut} />
      <ScrollView ref={scrollRef} contentContainerStyle={[styles.content, { paddingBottom: STEP_FOOTER_HEIGHT + insets.bottom + space[10] }]}>
        <FadeIn>
          <StepIntro
            step="payment"
            title={payment ? 'Confirm and pay' : 'Review and confirm'}
            description={
              payment
                ? `Everything below is part of your HELIXA ${inclusion}. You pay securely on PayPal's page; your orders are placed as soon as the payment is confirmed.`
                : `Everything below is part of your HELIXA ${inclusion}. Check the details, then confirm to place your orders.`
            }
          />
        </FadeIn>

        {state.status === 'loading' ? <SkeletonCard label="Loading your order" /> : null}

        {state.status === 'error' ? (
          <View style={styles.error}>
            <Alert tone="error">{state.message}</Alert>
            <Button variant="secondary" onPress={retry} iconEnd={<RotateCcw size={15} color={colors.teal} />} style={styles.retry}>
              Try again
            </Button>
          </View>
        ) : null}

        {state.status === 'ready' ? (
          <FadeIn delay={100}>
            <OrderSummary checkout={state.data} inclusion={inclusion} onEdit={() => navigation.goBack()} />
          </FadeIn>
        ) : null}

        {state.status === 'ready' && payment ? (
          <FadeIn delay={160}>
            <PaymentPanel payment={payment} phase={paypal.phase} message={paypal.message} onReopen={paypal.reopen} onCancel={paypal.cancel} />
          </FadeIn>
        ) : null}

        {error ? <Alert tone="error">{error}</Alert> : null}
      </ScrollView>

      <StepFooter
        note={payment ? 'Payments are processed securely by PayPal.' : 'Your details are encrypted and only shared with your care providers.'}
        icon={<Lock size={13} strokeWidth={1.8} color={colors.gold} />}
      >
        <View style={styles.actions}>
          <Button variant="ghost" onPress={() => navigation.goBack()} disabled={busy} style={styles.back}>
            Back
          </Button>
          {mainAction()}
        </View>
      </StepFooter>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  content: {
    gap: space[5],
    paddingHorizontal: space[4],
    paddingTop: space[6],
  },
  error: {
    gap: space[4],
  },
  retry: {
    alignSelf: 'flex-start',
  },
  actions: {
    flexDirection: 'row',
    gap: space[3],
  },
  back: {
    flex: 0,
    paddingHorizontal: space[5],
  },
  confirm: {
    flex: 1,
  },
})
