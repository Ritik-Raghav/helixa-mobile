import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { getPasswordStrength } from '../../lib/passwordStrength'
import { colors, fonts, space, text } from '../../theme/tokens'

const TONES = [colors.border, colors.urgent, colors.pending, colors.teal, colors.success] as const

export function PasswordStrength({ password }: { password: string }) {
  const { level, label } = getPasswordStrength(password)
  if (!level) return null

  return (
    <View style={styles.meter} accessibilityLabel={`Password strength: ${label}`} accessibilityLiveRegion="polite">
      <View style={styles.bars}>
        {[0, 1, 2, 3].map((index) => (
          <View key={index} style={[styles.bar, { backgroundColor: index < level ? TONES[level] : colors.border }]} />
        ))}
      </View>
      <Text style={[styles.label, { color: TONES[level] }]}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  meter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    marginTop: -space[1],
  },
  bars: {
    flex: 1,
    flexDirection: 'row',
    gap: space[1],
  },
  bar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  label: {
    minWidth: 44,
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    textAlign: 'right',
  },
})
