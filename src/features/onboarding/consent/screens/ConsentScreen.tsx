import React, { useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { RotateCcw } from 'lucide-react-native'
import { Alert } from '../../../../components/ui/Alert'
import { Button } from '../../../../components/ui/Button'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { colors, space } from '../../../../theme/tokens'
import { ConsentForm } from '../components/ConsentForm'
import { ConsentLayout } from '../components/ConsentLayout'
import { SkeletonCard } from '../../../../components/ui/SkeletonCard'
import { useConsentSet } from '../hooks/useConsentSet'

const OUTDATED_NOTICE = 'Our consent wording has just been updated. Please review it and confirm again.'

/** G05: consents and notification preferences (onboarding step 3). */
export function ConsentScreen() {
  const { state, reload } = useConsentSet()
  const [notice, setNotice] = useState<string | null>(null)

  const handleOutdated = useCallback(() => {
    setNotice(OUTDATED_NOTICE)
    reload()
  }, [reload])

  if (state.status === 'ready') {
    return <ConsentForm key={state.data.version} set={state.data} notice={notice} onOutdated={handleOutdated} />
  }

  return (
    <ConsentLayout
      returning={false}
      progress={0}
      footerNote="Please confirm each required item."
      ready={false}
      canContinue={false}
      onContinue={() => undefined}
    >
      {state.status === 'loading' ? (
        <SkeletonCard label="Loading your consent information" />
      ) : (
        <FadeIn>
          <View style={styles.error}>
            <Alert tone="error">{state.message}</Alert>
            <Button
              variant="secondary"
              onPress={reload}
              iconEnd={<RotateCcw size={15} color={colors.teal} />}
              style={styles.retry}
            >
              Try again
            </Button>
          </View>
        </FadeIn>
      )}
    </ConsentLayout>
  )
}

const styles = StyleSheet.create({
  error: {
    gap: space[4],
  },
  retry: {
    alignSelf: 'flex-start',
  },
})
