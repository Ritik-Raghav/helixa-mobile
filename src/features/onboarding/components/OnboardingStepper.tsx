import React, { useEffect, useRef } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'
import { colors, duration, fonts, space, text } from '../../../theme/tokens'
import { ONBOARDING_STEPS, stepIndex, type OnboardingStepId } from '../config/steps'

/** Compact stepper from the design system: "Step n of 6", the current step, what's next and six bars. */
export function OnboardingStepper({ current, progress = 0.15 }: { current: OnboardingStepId; progress?: number }) {
  const index = stepIndex(current)
  const next = ONBOARDING_STEPS[index + 1]
  const fill = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(fill, { toValue: progress, duration: duration.slow, delay: 150, useNativeDriver: false }).start()
  }, [fill, progress])

  return (
    <View
      style={styles.stepper}
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${index + 1} of ${ONBOARDING_STEPS.length}: ${ONBOARDING_STEPS[index].label}`}
    >
      <View style={styles.row}>
        <View style={styles.texts}>
          <Text style={styles.count}>
            Step {index + 1} of {ONBOARDING_STEPS.length}
          </Text>
          <Text style={styles.current}>{ONBOARDING_STEPS[index].label}</Text>
        </View>
        {next && <Text style={styles.next}>Next · {next.label}</Text>}
      </View>
      <View style={styles.bars}>
        {ONBOARDING_STEPS.map((step, position) => (
          <View key={step.id} style={styles.track}>
            {position < index && <View style={[StyleSheet.absoluteFill, styles.done]} />}
            {position === index && (
              <Animated.View
                style={[
                  styles.currentFill,
                  { width: fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) },
                ]}
              />
            )}
          </View>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  stepper: {
    gap: space[3],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  texts: {
    gap: 2,
  },
  count: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  current: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.teal,
  },
  next: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
    marginBottom: 3,
  },
  bars: {
    flexDirection: 'row',
    gap: space[1],
  },
  track: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
    backgroundColor: colors.border,
  },
  done: {
    backgroundColor: colors.teal,
  },
  currentFill: {
    height: '100%',
    backgroundColor: colors.gold,
  },
})
