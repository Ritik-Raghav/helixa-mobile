import React, { useCallback, useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { RotateCcw } from 'lucide-react-native'
import { Alert } from '../../../../components/ui/Alert'
import { Button } from '../../../../components/ui/Button'
import { SkeletonCard } from '../../../../components/ui/SkeletonCard'
import { ApiError } from '../../../../lib/api/client'
import { colors, space } from '../../../../theme/tokens'
import { useSession } from '../../../auth/session/SessionContext'
import { OnboardingHeader } from '../../components/OnboardingHeader'
import { getAssessment, type AssessmentData } from '../api/assessmentApi'
import { AssessmentFlow } from '../components/AssessmentFlow'
import { AssessmentProvider } from '../state/AssessmentProvider'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: AssessmentData }

const describeLoadError = (failure: unknown) =>
  failure instanceof ApiError && failure.kind !== 'http'
    ? "We couldn't reach HELIXA. Please check your connection."
    : "We couldn't load your health assessment."

/** G06: the health assessment (onboarding step 4), loaded from the server and autosaved as you go. */
export function AssessmentScreen() {
  const { signOut } = useSession()
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getAssessment()
      .then((data) => active && setState({ status: 'ready', data }))
      .catch((failure: unknown) => active && setState({ status: 'error', message: describeLoadError(failure) }))
    return () => {
      active = false
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  if (state.status === 'ready') {
    const { data } = state
    return (
      <AssessmentProvider initial={data}>
        <AssessmentFlow alreadySubmittedAt={data.draft.submitted ? new Date(data.draft.submittedAt ?? Date.now()) : null} />
      </AssessmentProvider>
    )
  }

  return (
    <View style={styles.screen}>
      <OnboardingHeader step="assessment" progress={0} actionLabel="Sign out" onAction={signOut} />
      <View style={styles.body}>
        {state.status === 'loading' ? (
          <SkeletonCard label="Loading your health assessment" />
        ) : (
          <View style={styles.error}>
            <Alert tone="error">{state.message}</Alert>
            <Button variant="secondary" onPress={retry} iconEnd={<RotateCcw size={15} color={colors.teal} />} style={styles.retry}>
              Try again
            </Button>
          </View>
        )}
      </View>
    </View>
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
