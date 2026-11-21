import React from 'react'
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Emblem } from '../../../components/brand/Emblem'
import { Wordmark } from '../../../components/brand/Wordmark'
import { colors, fonts, space, text } from '../../../theme/tokens'
import type { OnboardingStepId } from '../config/steps'
import { OnboardingStepper } from './OnboardingStepper'

interface OnboardingHeaderProps {
  step: OnboardingStepId
  /** How far through the current step the guest is, 0 to 1. */
  progress?: number
  /** Omitted when there is nothing to offer, e.g. once registration is complete. */
  actionLabel?: string
  onAction?: () => void
}

/** Lock-up, a quiet text action (Sign in / Sign out) and the stepper, pinned above each step. */
export function OnboardingHeader({ step, progress, actionLabel, onAction }: OnboardingHeaderProps) {
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.header, { paddingTop: insets.top + space[3] }]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.top}>
        <View style={styles.lockup}>
          <Emblem />
          <Wordmark />
        </View>
        {actionLabel && onAction ? (
          <Pressable accessibilityRole="button" onPress={onAction} hitSlop={10} style={styles.action}>
            <Text style={styles.actionText}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
      <OnboardingStepper current={step} progress={progress} />
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    gap: space[5],
    paddingHorizontal: space[5],
    paddingBottom: space[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.ivory,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  action: {
    minHeight: 44,
    justifyContent: 'center',
  },
  actionText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
})
