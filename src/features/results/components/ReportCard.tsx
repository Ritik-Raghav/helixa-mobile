import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { ArrowRight, Droplet, FileText, ScanLine, Ship, Watch, type LucideIcon } from 'lucide-react-native'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'
import { inRow, StatusChip } from '../../dashboard/components/StatusCard'
import { formatDate, REPORT_TYPE_LABEL, REVIEW_STATUS } from '../model/labels'
import type { ReportSummary } from '../model/types'

const ICONS: Record<ReportSummary['type'], LucideIcon> = {
  blood: Droplet,
  scan: ScanLine,
  onboard: Ship,
  ring_summary: Watch,
  other: FileText,
}

interface ReportCardProps {
  report: ReportSummary & { valueCount: number }
  onOpen: () => void
}

/** One report in the list (G22): the whole card opens it. */
export function ReportCard({ report, onOpen }: ReportCardProps) {
  const Icon = ICONS[report.type]
  const review = REVIEW_STATUS[report.reviewStatus]
  const date = formatDate(report.reportDate ?? report.receivedAt)
  const facts = [report.source, date, report.valueCount ? `${report.valueCount} values` : null].filter(Boolean).join(' · ')

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${report.title}, ${review.label}`}
      onPress={onOpen}
      style={({ pressed }) => [styles.card, shadow.card, pressed && styles.pressed]}
    >
      <View style={styles.head}>
        <View style={styles.icon}>
          <Icon size={18} color={colors.teal} strokeWidth={1.6} />
        </View>
        <StatusChip tone={review.tone} label={review.label} style={inRow} />
      </View>
      <Text style={styles.type}>{REPORT_TYPE_LABEL[report.type]}</Text>
      <Text style={styles.title}>{report.title}</Text>
      {facts ? <Text style={styles.facts}>{facts}</Text> : null}
      <View style={styles.foot}>
        <Text style={styles.action}>View report</Text>
        <ArrowRight size={14} color={colors.teal} />
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space[1],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  pressed: {
    borderColor: colors.goldLight,
    transform: [{ scale: 0.99 }],
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space[2],
  },
  icon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    backgroundColor: colors.neutralBg,
  },
  type: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 23,
    lineHeight: 29,
    color: colors.teal,
  },
  facts: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    marginTop: space[3],
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  action: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
})
