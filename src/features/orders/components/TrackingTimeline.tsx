import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Check } from 'lucide-react-native'
import { colors, fonts, space, text } from '../../../theme/tokens'
import type { CollectionMethod } from '../../onboarding/diagnostics/model/types'
import { CURRENT_TEXT, formatDateTime, HOME_VISIT_TEXT } from '../model/format'
import type { TimelineStep } from '../model/types'

/** Vertical timeline (PRD §12.1, §12.4): teal ticks for done, a gold ring for the current step. */
interface TrackingTimelineProps {
  steps: TimelineStep[]
  /** Blood tests: home visits describe some steps differently. */
  collection?: CollectionMethod
  /** What is happening during the current step; defaults to the blood test wording. */
  currentText?: Record<string, string>
}

export function TrackingTimeline({ steps, collection, currentText = CURRENT_TEXT }: TrackingTimelineProps) {
  return (
    <View accessibilityRole="list">
      {steps.map((step, index) => {
        const done = step.state === 'done'
        const current = step.state === 'current'
        const detail = current ? (collection === 'home_visit' && HOME_VISIT_TEXT[step.status]) || currentText[step.status] : null
        const when = done ? (step.at ? formatDateTime(step.at) : 'Completed') : current ? 'In progress' : 'Pending'
        return (
          <View key={step.status} style={styles.row} accessibilityLabel={`${step.label}, ${when}`}>
            <View style={styles.rail}>
              <View style={[styles.dot, done && styles.dotDone, current && styles.dotCurrent]}>
                {done ? <Check size={13} strokeWidth={2.6} color={colors.textOnTeal} /> : <Text style={[styles.number, current && styles.numberCurrent]}>{index + 1}</Text>}
              </View>
              {index < steps.length - 1 ? <View style={[styles.line, done && styles.lineDone]} /> : null}
            </View>
            <View style={styles.body}>
              <Text style={[styles.label, step.state === 'upcoming' && styles.labelUpcoming]}>{step.label}</Text>
              <Text style={[styles.when, done && styles.whenDone, current && styles.whenCurrent]}>{when}</Text>
              {detail ? <Text style={styles.detail}>{detail}</Text> : null}
            </View>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: space[3],
  },
  rail: {
    alignItems: 'center',
  },
  dot: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: colors.ivorySoft,
  },
  dotDone: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  dotCurrent: {
    borderWidth: 2,
    borderColor: colors.gold,
    backgroundColor: colors.goldTint,
  },
  number: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
    color: colors.textMuted,
  },
  numberCurrent: {
    color: colors.goldHover,
  },
  line: {
    flex: 1,
    width: 1,
    minHeight: 16,
    marginVertical: 3,
    backgroundColor: colors.border,
  },
  lineDone: {
    width: 2,
    backgroundColor: colors.teal,
  },
  body: {
    flex: 1,
    gap: 2,
    paddingTop: 4,
    paddingBottom: space[5],
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
  labelUpcoming: {
    color: colors.textSecondary,
  },
  when: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  whenDone: {
    color: colors.success,
  },
  whenCurrent: {
    color: colors.goldHover,
  },
  detail: {
    marginTop: space[1],
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
})
