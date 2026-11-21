import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ShieldAlert, Undo2 } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'
import { formatEffectiveDate } from '../model/consentContent'

interface ConsentAboutProps {
  version: string
  /** YYYY-MM-DD */
  effectiveAt: string
}

/** Version in force, how to withdraw consent, and the emergency limitation. */
export function ConsentAbout({ version, effectiveAt }: ConsentAboutProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.panel}>
        <View style={styles.versionRow}>
          <Text style={styles.eyebrow}>Consent version</Text>
          <Text style={styles.version}>{`v${version} · ${formatEffectiveDate(effectiveAt)}`}</Text>
        </View>

        <View style={styles.withdraw}>
          <View style={styles.withdrawTitleRow}>
            <Undo2 size={15} strokeWidth={1.8} color={colors.gold} />
            <Text style={styles.withdrawTitle}>How to withdraw consent</Text>
          </View>
          <Text style={styles.paragraph}>
            You can withdraw optional consents at any time from your profile. To withdraw a required consent, contact
            the HELIXA team. We will explain how it affects your care.
          </Text>
          <Text style={styles.paragraph}>Withdrawing consent never deletes the reports already in your record.</Text>
        </View>
      </View>

      <View style={styles.emergency} accessibilityRole="summary">
        <ShieldAlert size={18} strokeWidth={1.7} color={colors.urgent} />
        <View style={styles.emergencyText}>
          <Text style={styles.emergencyTitle}>HELIXA does not provide emergency care.</Text>
          <Text style={styles.paragraph}>
            In an emergency, call your local emergency number (999 in the UK, 112 in the EU).
          </Text>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    gap: space[3],
  },
  panel: {
    gap: space[4],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.ivorySoft,
  },
  versionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    paddingBottom: space[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  eyebrow: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  version: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.teal,
  },
  withdraw: {
    gap: space[2],
  },
  withdrawTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  withdrawTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  paragraph: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  emergency: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
    padding: space[4],
    borderWidth: 1,
    borderColor: 'rgba(165, 70, 60, 0.18)',
    borderRadius: radius.lg,
    backgroundColor: colors.urgentBg,
  },
  emergencyText: {
    flex: 1,
    gap: 2,
  },
  emergencyTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.urgent,
  },
})
