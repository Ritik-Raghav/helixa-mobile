import React from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { Sparkles } from 'lucide-react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Card } from '../../../components/ui/Card'
import { FadeIn } from '../../../components/ui/FadeIn'
import { colors, radius, space } from '../../../theme/tokens'
import { type } from '../../../theme/typography'
import { useSession } from '../../auth/session/SessionContext'
import { OnboardingHeader } from '../components/OnboardingHeader'
import { StepIntro } from '../components/StepIntro'
import { isOnboardingStep, type OnboardingStepId } from '../config/steps'

const TITLES: Record<OnboardingStepId, string> = {
  account: 'Create your account',
  route: 'Choose your route',
  consent: 'Your consent',
  assessment: 'Health assessment',
  diagnostics: 'Diagnostics',
  payment: 'Review and confirm',
}

/** Shows the guest's current onboarding step. Each step's real screen replaces this as it is built. */
export function OnboardingStepScreen() {
  const { session, signOut } = useSession()
  const insets = useSafeAreaInsets()
  const current = session.status === 'signed-in' ? session.onboarding.currentStep : 'route'
  const step: OnboardingStepId = isOnboardingStep(current) ? current : 'route'
  const firstName = session.status === 'signed-in' ? session.user.fullName.split(' ')[0] : ''

  return (
    <View style={styles.screen}>
      <OnboardingHeader step={step} actionLabel="Sign out" onAction={signOut} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space[10] }]}>
        <FadeIn>
          <StepIntro step={step} title={TITLES[step]} />
        </FadeIn>
        <FadeIn delay={120}>
          <Card accent>
            <View style={styles.icon}>
              <Sparkles size={20} color={colors.gold} strokeWidth={1.6} />
            </View>
            <Text style={type.title}>Welcome to HELIXA{firstName ? `, ${firstName}` : ''}</Text>
            <Text style={[type.description, styles.text]}>
              Your progress is saved. This step is coming to the app next, and you'll continue from here as soon as it
              arrives.
            </Text>
          </Card>
        </FadeIn>
      </ScrollView>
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
  icon: {
    width: 44,
    height: 44,
    marginBottom: space[4],
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(184, 155, 110, 0.45)',
  },
  text: {
    marginTop: space[3],
  },
})

