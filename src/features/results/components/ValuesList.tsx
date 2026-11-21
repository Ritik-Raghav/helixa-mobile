import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CircleDashed, ShieldCheck } from 'lucide-react-native'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'
import { POSITION_LABEL } from '../model/labels'
import type { ReportDetail, StructuredValue } from '../model/types'

const POSITION_COLOR = { below: colors.pending, within: colors.success, above: colors.pending } as const

function ValueRow({ value, last }: { value: StructuredValue; last: boolean }) {
  const unverified = value.verification === 'unverified'
  return (
    <View style={[styles.row, unverified && styles.rowUnverified, last && styles.rowLast]}>
      <View style={styles.top}>
        <Text style={styles.name}>{value.name}</Text>
        <Text style={styles.value}>
          {value.value ?? '—'}
          {value.unit ? <Text style={styles.unit}>{` ${value.unit}`}</Text> : null}
        </Text>
      </View>
      <View style={styles.bottom}>
        <Text style={styles.range}>
          <Text style={styles.rangeLabel}>{value.reference ? 'RANGE  ' : 'NO RANGE GIVEN'}</Text>
          {value.reference ?? ''}
        </Text>
        {value.position ? (
          <Text style={[styles.position, { color: POSITION_COLOR[value.position] }]}>{POSITION_LABEL[value.position]}</Text>
        ) : null}
      </View>
      {unverified ? (
        <View style={styles.badge}>
          <CircleDashed size={11} color={colors.goldHover} strokeWidth={2} />
          <Text style={styles.badgeText}>Unverified</Text>
        </View>
      ) : (
        <View style={styles.badge}>
          <ShieldCheck size={11} color={colors.success} strokeWidth={2} />
          <Text style={[styles.badgeText, styles.verified]}>Verified</Text>
        </View>
      )}
    </View>
  )
}

/** G23 values grouped by area; unverified values look different (BR-12) and the original report is authoritative. */
export function ValuesList({ groups, unverifiedCount }: { groups: ReportDetail['valueGroups']; unverifiedCount: number }) {
  if (!groups.length) return null
  return (
    <View style={[styles.card, shadow.card]}>
      <Text style={styles.title} accessibilityRole="header">
        Values from your report
      </Text>
      {unverifiedCount > 0 ? (
        <Text style={styles.note}>
          These values are copied automatically from the laboratory report and haven't yet been checked by HELIXA. If anything
          differs, the original report is correct. Ranges are the laboratory's own.
        </Text>
      ) : null}
      {groups.map((group) => (
        <View key={group.id} style={styles.group}>
          <Text style={styles.groupTitle}>{group.label}</Text>
          {group.values.map((value, index) => (
            <ValueRow key={value.id} value={value} last={index === group.values.length - 1} />
          ))}
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space[4],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    color: colors.teal,
  },
  note: {
    fontFamily: fonts.sansLight,
    fontSize: text.xs,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  group: {
    gap: space[2],
  },
  groupTitle: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  row: {
    gap: space[1],
    paddingVertical: space[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowUnverified: {
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.goldLight,
    borderRadius: radius.md,
    marginVertical: space[1],
  },
  top: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space[3],
  },
  name: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.text,
  },
  value: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 26,
    color: colors.teal,
  },
  unit: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  range: {
    flexShrink: 1,
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  rangeLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: colors.textMuted,
  },
  position: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgeText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10.5,
    color: colors.goldHover,
  },
  verified: {
    color: colors.success,
  },
})
