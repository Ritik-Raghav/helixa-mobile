import React, { type ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { ArrowRight, CircleCheck } from 'lucide-react-native'
import { Button } from '../../../../components/ui/Button'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { colors, space } from '../../../../theme/tokens'
import { useSession } from '../../../auth/session/SessionContext'
import { OnboardingHeader } from '../../components/OnboardingHeader'
import { STEP_FOOTER_HEIGHT, StepFooter } from '../../components/StepFooter'
import { StepIntro } from '../../components/StepIntro'

interface ConsentLayoutProps {
  returning: boolean
  /** How much of the step is done, 0 to 1. */
  progress: number
  footerNote: string
  ready: boolean
  canContinue: boolean
  submitting?: boolean
  onContinue: () => void
  children: ReactNode
}

/** The frame shared by every state of the consent step: header, intro, scrolling body and pinned Continue. */
export function ConsentLayout({
  returning,
  progress,
  footerNote,
  ready,
  canContinue,
  submitting = false,
  onContinue,
  children,
}: ConsentLayoutProps) {
  const { signOut } = useSession()

  return (
    <View style={styles.screen}>
      <OnboardingHeader step="consent" progress={progress} actionLabel="Sign out" onAction={signOut} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: STEP_FOOTER_HEIGHT + space[12] }]}
        keyboardShouldPersistTaps="handled"
      >
        <FadeIn>
          <StepIntro
            step="consent"
            title="Your consent"
            description={
              returning
                ? 'These are the choices you saved. You can review or change them before continuing.'
                : 'Please read and confirm each item. Required items are marked, and nothing is ticked for you.'
            }
          />
        </FadeIn>
        {children}
      </ScrollView>

      <StepFooter
        note={footerNote}
        icon={<CircleCheck size={14} strokeWidth={1.8} color={ready ? colors.success : colors.gold} />}
      >
        <Button
          onPress={onContinue}
          disabled={!canContinue}
          loading={submitting}
          iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}
          accessibilityHint={canContinue ? 'Saves your consent and continues' : 'Confirm every required item first'}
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
})
