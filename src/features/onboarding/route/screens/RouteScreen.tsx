import React, { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { ArrowRight, Info } from 'lucide-react-native'
import { Alert } from '../../../../components/ui/Alert'
import { Button } from '../../../../components/ui/Button'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { colors, space } from '../../../../theme/tokens'
import type { GuestRoute } from '../../../auth/model/types'
import { useSession } from '../../../auth/session/SessionContext'
import { OnboardingHeader } from '../../components/OnboardingHeader'
import { STEP_FOOTER_HEIGHT, StepFooter } from '../../components/StepFooter'
import { StepIntro } from '../../components/StepIntro'
import { saveRoute } from '../api/routeApi'
import { RouteComparison } from '../components/RouteComparison'
import { RouteOptionCard } from '../components/RouteOptionCard'
import { describeRouteError, ROUTE_OPTIONS } from '../model/routeContent'

/** G04: choose Voyage or Non-Voyage (onboarding step 2). */
export function RouteScreen() {
  const { session, signOut, applyProgress } = useSession()
  const savedRoute = session.status === 'signed-in' ? session.user.route : null
  const [chosen, setChosen] = useState<GuestRoute | null>(null)
  const route = chosen ?? savedRoute
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const select = (value: GuestRoute) => {
    setChosen(value)
    setError(null)
  }

  const submit = async () => {
    if (!route || busy) return
    setBusy(true)
    setError(null)
    try {
      applyProgress(await saveRoute(route))
    } catch (failure) {
      setError(describeRouteError(failure))
      setBusy(false)
    }
  }

  return (
    <View style={styles.screen}>
      <OnboardingHeader step="route" progress={route ? 0.5 : 0.15} actionLabel="Sign out" onAction={signOut} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: STEP_FOOTER_HEIGHT + space[12] }]}>
        <FadeIn>
          <StepIntro
            step="route"
            title="Welcome to HELIXA."
            description="Your journey to better health starts here. Please choose the route that best suits your journey."
          />
        </FadeIn>

        <View accessibilityRole="radiogroup" accessibilityLabel="Choose your route" style={styles.options}>
          {ROUTE_OPTIONS.map((option, index) => (
            <FadeIn key={option.value} delay={120 + index * 100}>
              <RouteOptionCard option={option} selected={route === option.value} onSelect={() => select(option.value)} />
            </FadeIn>
          ))}
        </View>

        <FadeIn delay={340}>
          <RouteComparison selected={route} />
        </FadeIn>

        {error && <Alert tone="error">{error}</Alert>}
      </ScrollView>

      <StepFooter
        note="You can confirm or change your route after your consultations."
        icon={<Info size={14} strokeWidth={1.8} color={colors.gold} />}
      >
        <Button
          onPress={submit}
          disabled={!route}
          loading={busy}
          iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}
          accessibilityHint={route ? 'Saves your route and continues' : 'Choose a route first'}
        >
          Continue
        </Button>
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
    gap: space[6],
    paddingHorizontal: space[4],
    paddingTop: space[6],
  },
  options: {
    gap: space[4],
  },
})
