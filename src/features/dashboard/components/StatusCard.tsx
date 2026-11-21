import React from 'react'
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'
import { ArrowRight, type LucideIcon } from 'lucide-react-native'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'
import type { ChipTone, StatusCopy } from '../model/statusCopy'

const TONES: Record<ChipTone, { bg: string; fg: string; dot: string }> = {
  neutral: { bg: colors.neutralBg, fg: colors.teal, dot: colors.teal },
  pending: { bg: colors.pendingBg, fg: colors.pending, dot: colors.pending },
  success: { bg: colors.successBg, fg: colors.success, dot: colors.success },
  urgent: { bg: colors.urgentBg, fg: colors.urgent, dot: colors.urgent },
  gold: { bg: colors.goldTint, fg: colors.goldHover, dot: colors.gold },
}

interface StatusChipProps {
  tone: ChipTone
  label: string
  /** The chip keeps to its own width at the start of a column; beside an icon or title, pass `inRow` to centre it on that row. */
  style?: StyleProp<ViewStyle>
}

export const inRow: ViewStyle = { alignSelf: 'center' }

export function StatusChip({ tone, label, style }: StatusChipProps) {
  const t = TONES[tone]
  return (
    <View style={[styles.chip, { backgroundColor: t.bg }, style]}>
      <View style={[styles.dot, { backgroundColor: t.dot }]} />
      <Text style={[styles.chipText, { color: t.fg }]}>{label}</Text>
    </View>
  )
}

interface StatusCardProps {
  icon: LucideIcon
  /** What the card is about, e.g. "Blood test". */
  label: string
  copy: StatusCopy
  /** Reference line under the text, e.g. the laboratory order number. */
  meta?: string | null
  action?: { label: string; onPress: () => void }
}

/** One tracked item on Home: label, status chip, serif headline, plain text, reference. */
export function StatusCard({ icon: Icon, label, copy, meta, action }: StatusCardProps) {
  return (
    <View style={[styles.card, shadow.card]}>
      <View style={styles.head}>
        <View style={styles.icon}>
          <Icon size={18} color={colors.teal} strokeWidth={1.6} />
        </View>
        <StatusChip tone={copy.tone} label={copy.chip} style={inRow} />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.headline}>{copy.headline}</Text>
      <Text style={styles.body}>{copy.text}</Text>
      {meta || action ? (
        <View style={styles.foot}>
          {meta ? <Text style={styles.meta}>{meta}</Text> : <View />}
          {action ? (
            <Pressable accessibilityRole="button" onPress={action.onPress} hitSlop={8} style={styles.action}>
              <Text style={styles.actionText}>{action.label}</Text>
              <ArrowRight size={14} color={colors.teal} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  )
}

/** Serif section title with an optional hint, e.g. "Your diagnostics". */
export function SectionHeading({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {title}
        </Text>
        <View style={styles.sectionLine} />
      </View>
      {hint ? <Text style={styles.sectionHint}>{hint}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1] + 2,
    paddingVertical: 4,
    paddingHorizontal: space[2] + 2,
    borderRadius: radius.pill,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  chipText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  card: {
    gap: space[1],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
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
  label: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  headline: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    color: colors.teal,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    marginTop: space[3],
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  meta: {
    flexShrink: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  actionText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  section: {
    gap: space[1],
    marginTop: space[3],
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
  },
  sectionTitle: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 35,
    color: colors.teal,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.goldLight,
    opacity: 0.6,
  },
  sectionHint: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
})
