import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Lock, Phone, ShieldCheck, TriangleAlert } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'
import { useSession } from '../../../auth/session/SessionContext'
import type { UrgentSafetyRule } from '../model/types'

/** Opens a block of related questions inside a section, e.g. Energy, Sleep and Stress. */
export function BlockHeading({ label, hint }: { label: string; hint?: string }) {
  return (
    <View style={styles.block}>
      <View style={styles.blockRow}>
        <Text style={styles.blockLabel} accessibilityRole="header">
          {label}
        </Text>
        <View style={styles.blockLine} />
      </View>
      {hint ? <Text style={styles.blockHint}>{hint}</Text> : null}
    </View>
  )
}

/** Details already given at registration, shown rather than asked again (PRD G06). */
export function RegistrationSummary() {
  const { session } = useSession()
  if (session.status !== 'signed-in') return null

  return (
    <View style={styles.summary}>
      <Text style={styles.eyebrow}>From your registration</Text>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryKey}>Name</Text>
        <Text style={styles.summaryValue}>{session.user.fullName}</Text>
      </View>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryKey}>Email</Text>
        <Text style={styles.summaryValue} numberOfLines={1}>
          {session.user.email}
        </Text>
      </View>
      <View style={styles.note}>
        <Lock size={12} color={colors.textMuted} strokeWidth={2} />
        <Text style={styles.noteText}>
          Your date of birth and country are already on file. To change any of these, contact the Concierge Desk.
        </Text>
      </View>
    </View>
  )
}

/** PRD G06-B: one confidential assessment feeds both programmes (BR-13). */
export function ProgrammeBanner() {
  return (
    <View style={styles.banner}>
      <ShieldCheck size={18} color={colors.gold} strokeWidth={1.7} />
      <View style={styles.bannerText}>
        <Text style={styles.bannerTitle}>One confidential assessment for Cellular Advantage™ and Sacred Vitality™.</Text>
        <Text style={styles.bannerBody}>Your answers are seen only by your authorised HELIXA professionals.</Text>
      </View>
    </View>
  )
}

/** Urgent-care guidance shown the moment an answer meets a safety rule (BR-21). Serious, never alarmist. */
export function UrgentSafetyNotice({ rules }: { rules: readonly UrgentSafetyRule[] }) {
  return (
    <>
      {rules.map((rule) => (
        <View key={rule.id} style={styles.urgent} accessibilityRole="alert" accessibilityLiveRegion="assertive">
          <TriangleAlert size={18} color={colors.urgent} strokeWidth={1.8} />
          <View style={styles.urgentText}>
            <Text style={styles.urgentTitle}>{rule.title}</Text>
            <Text style={styles.urgentBody}>{rule.message}</Text>
            <View style={styles.call}>
              <Phone size={13} color={colors.urgent} strokeWidth={2} />
              <Text style={styles.callText}>Emergency: 999 (UK) · 112 (EU)</Text>
            </View>
          </View>
        </View>
      ))}
    </>
  )
}

const styles = StyleSheet.create({
  block: {
    gap: space[1],
    paddingTop: space[3],
  },
  blockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
  },
  blockLabel: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    color: colors.teal,
  },
  blockLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.goldLight,
    opacity: 0.6,
  },
  blockHint: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  summary: {
    gap: space[3],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.ivorySoft,
  },
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  summaryRow: {
    gap: 2,
  },
  summaryKey: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  summaryValue: {
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    color: colors.text,
  },
  note: {
    flexDirection: 'row',
    gap: space[2],
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  noteText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textMuted,
  },
  banner: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: radius.lg,
    backgroundColor: colors.goldTint,
  },
  bannerText: {
    flex: 1,
    gap: space[1],
  },
  bannerTitle: {
    fontFamily: fonts.serif,
    fontSize: 18,
    lineHeight: 23,
    color: colors.teal,
  },
  bannerBody: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  urgent: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderWidth: 1,
    borderColor: 'rgba(165, 70, 60, 0.3)',
    borderRadius: radius.lg,
    backgroundColor: colors.urgentBg,
  },
  urgentText: {
    flex: 1,
    gap: space[1],
  },
  urgentTitle: {
    fontFamily: fonts.sansBold,
    fontSize: text.sm,
    color: colors.urgent,
  },
  urgentBody: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.text,
  },
  call: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    marginTop: space[1],
  },
  callText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.urgent,
  },
})
