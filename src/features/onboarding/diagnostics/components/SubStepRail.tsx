import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Check } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'

export type DiagnosticStep = 'blood-test' | 'ring' | 'summary'

export const DIAGNOSTIC_STEPS: ReadonlyArray<{ id: DiagnosticStep; label: string }> = [
  { id: 'blood-test', label: 'Blood test' },
  { id: 'ring', label: 'Ring' },
  { id: 'summary', label: 'Summary' },
]

interface SubStepRailProps {
  current: DiagnosticStep
  done: ReadonlySet<DiagnosticStep>
  onSelect: (step: DiagnosticStep) => void
}

/** Diagnostics sub-steps as pills (never in the main stepper). Finished ones can be reopened. */
export function SubStepRail({ current, done, onSelect }: SubStepRailProps) {
  return (
    <View style={styles.rail} accessibilityRole="tablist">
      {DIAGNOSTIC_STEPS.map((step, index) => {
        const active = step.id === current
        const finished = done.has(step.id)
        const reachable = active || finished || done.has(DIAGNOSTIC_STEPS[index - 1]?.id)
        return (
          <Pressable
            key={step.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active, disabled: !reachable }}
            disabled={!reachable || active}
            onPress={() => onSelect(step.id)}
            style={[styles.pill, active && styles.active, finished && !active && styles.finished]}
          >
            <View style={[styles.badge, active && styles.badgeActive, finished && !active && styles.badgeDone]}>
              {finished && !active ? (
                <Check size={11} strokeWidth={3} color={colors.textOnTeal} />
              ) : (
                <Text style={[styles.badgeText, active && styles.badgeTextActive]}>{index + 1}</Text>
              )}
            </View>
            <Text style={[styles.label, active && styles.labelActive, !reachable && styles.labelMuted]}>{step.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  rail: {
    flexDirection: 'row',
    gap: space[2],
  },
  pill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1] + 2,
    minHeight: 44,
    paddingHorizontal: space[2],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.ivorySoft,
  },
  active: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  finished: {
    borderColor: colors.goldLight,
    backgroundColor: colors.surface,
  },
  badge: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: 10,
  },
  badgeActive: {
    borderColor: colors.ivory,
  },
  badgeDone: {
    borderColor: colors.gold,
    backgroundColor: colors.gold,
  },
  badgeText: {
    fontFamily: fonts.sansBold,
    fontSize: 10,
    color: colors.teal,
  },
  badgeTextActive: {
    color: colors.textOnTeal,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.teal,
  },
  labelActive: {
    color: colors.textOnTeal,
  },
  labelMuted: {
    color: colors.textMuted,
  },
})
