import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { BackHandler, StyleSheet, View } from 'react-native'
import { RotateCcw } from 'lucide-react-native'
import { Alert } from '../../../../components/ui/Alert'
import { Button } from '../../../../components/ui/Button'
import { SkeletonCard } from '../../../../components/ui/SkeletonCard'
import { ApiError } from '../../../../lib/api/client'
import type { RootScreenProps } from '../../../../navigation/types'
import { colors, space } from '../../../../theme/tokens'
import { useSession } from '../../../auth/session/SessionContext'
import { OnboardingHeader } from '../../components/OnboardingHeader'
import { getBloodTestSetup, getRingSetup } from '../api/diagnosticsApi'
import type { DiagnosticStep } from '../components/SubStepRail'
import type { BloodTestSetup, RingSetup } from '../model/types'
import { BloodTestView } from '../views/BloodTestView'
import { RingView } from '../views/RingView'
import { SummaryView } from '../views/SummaryView'

type Loaded = { blood: BloodTestSetup; ring: RingSetup }
type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: Loaded }

const describeLoadError = (failure: unknown) => {
  if (failure instanceof ApiError && failure.kind !== 'http') return "We couldn't reach HELIXA. Please check your connection."
  if (failure instanceof ApiError && failure.code === 'LAB_PRODUCT_UNAVAILABLE') return 'The blood test is not available right now. Please try again shortly.'
  return "We couldn't load your diagnostics."
}

const firstStep = ({ blood, ring }: Loaded): DiagnosticStep => (ring.order ? 'summary' : blood.request ? 'ring' : 'blood-test')

/** G07–G09: blood test, monitoring ring and a summary (onboarding step 5). */
export function DiagnosticsScreen({ navigation }: RootScreenProps<'Diagnostics'>) {
  const { session, signOut } = useSession()
  const inclusion = session.status === 'signed-in' && session.user.route === 'non-voyage' ? 'membership' : 'package'
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [step, setStep] = useState<DiagnosticStep>('blood-test')

  useEffect(() => {
    let active = true
    Promise.all([getBloodTestSetup(), getRingSetup()])
      .then(([blood, ring]) => {
        if (!active) return
        setState({ status: 'ready', data: { blood, ring } })
        setStep(firstStep({ blood, ring }))
      })
      .catch((failure: unknown) => active && setState({ status: 'error', message: describeLoadError(failure) }))
    return () => {
      active = false
    }
  }, [attempt])

  const data = state.status === 'ready' ? state.data : null
  const done = useMemo(() => {
    const finished = new Set<DiagnosticStep>()
    if (data?.blood.request) finished.add('blood-test')
    if (data?.ring.order) finished.add('ring')
    return finished
  }, [data])

  // The phone's Back button steps back through the sub-steps before leaving.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      // Payment sits on top of this screen; let its own Back close it.
      if (!navigation.isFocused() || step === 'blood-test') return false
      setStep(step === 'summary' ? 'ring' : 'blood-test')
      return true
    })
    return () => subscription.remove()
  }, [navigation, step])

  const update = useCallback((change: (current: Loaded) => Loaded) => {
    setState((current) => (current.status === 'ready' ? { status: 'ready', data: change(current.data) } : current))
  }, [])

  if (!data) {
    return (
      <View style={styles.screen}>
        <OnboardingHeader step="diagnostics" progress={0} actionLabel="Sign out" onAction={signOut} />
        <View style={styles.body}>
          {state.status === 'error' ? (
            <View style={styles.error}>
              <Alert tone="error">{state.message}</Alert>
              <Button
                variant="secondary"
                onPress={() => {
                  setState({ status: 'loading' })
                  setAttempt((n) => n + 1)
                }}
                iconEnd={<RotateCcw size={15} color={colors.teal} />}
                style={styles.retry}
              >
                Try again
              </Button>
            </View>
          ) : (
            <SkeletonCard label="Loading your diagnostics" />
          )}
        </View>
      </View>
    )
  }

  if (step === 'summary' && data.blood.request && data.ring.order) {
    return (
      <SummaryView
        blood={data.blood}
        request={data.blood.request}
        order={data.ring.order}
        done={done}
        onSelectStep={setStep}
        onContinue={() => navigation.navigate('Payment')}
      />
    )
  }

  if (step === 'ring' || step === 'summary') {
    return (
      <RingView
        key="ring"
        setup={data.ring}
        inclusion={inclusion}
        done={done}
        onSelectStep={setStep}
        onSaved={(order) => {
          update((current) => ({ ...current, ring: { ...current.ring, order } }))
          setStep('summary')
        }}
      />
    )
  }

  return (
    <BloodTestView
      key="blood"
      setup={data.blood}
      inclusion={inclusion}
      done={done}
      onSelectStep={setStep}
      onSaved={(request) => {
        update((current) => ({
          blood: { ...current.blood, request },
          ring: current.ring.order ? current.ring : { ...current.ring, defaults: { ...current.ring.defaults, address: request.address } },
        }))
        setStep('ring')
      }}
    />
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  body: {
    padding: space[4],
    paddingTop: space[6],
  },
  error: {
    gap: space[4],
  },
  retry: {
    alignSelf: 'flex-start',
  },
})
