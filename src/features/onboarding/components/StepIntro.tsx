import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Chip } from '../../../components/ui/Chip'
import { space } from '../../../theme/tokens'
import { type } from '../../../theme/typography'
import { ONBOARDING_STEPS, stepIndex, type OnboardingStepId } from '../config/steps'

interface StepIntroProps {
  step: OnboardingStepId
  title: string
  description?: string
}

export function StepIntro({ step, title, description }: StepIntroProps) {
  const index = stepIndex(step)

  return (
    <View style={styles.intro}>
      <Chip>{`Step ${String(index + 1).padStart(2, '0')} · ${ONBOARDING_STEPS[index].label}`}</Chip>
      <Text style={[type.title, styles.title]} accessibilityRole="header">
        {title}
      </Text>
      {description ? <Text style={type.description}>{description}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  intro: {
    gap: space[3],
  },
  title: {
    fontSize: 36,
    lineHeight: 40,
  },
})
