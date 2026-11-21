import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CircleAlert, Info } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../theme/tokens'

interface AlertProps {
  tone?: 'error' | 'info'
  children: string
}

export function Alert({ tone = 'info', children }: AlertProps) {
  const error = tone === 'error'
  const Icon = error ? CircleAlert : Info

  return (
    <View
      accessibilityRole={error ? 'alert' : 'text'}
      accessibilityLiveRegion="polite"
      style={[styles.alert, error ? styles.error : styles.info]}
    >
      <Icon size={16} color={error ? colors.urgent : colors.gold} strokeWidth={1.8} />
      <Text style={[styles.text, { color: error ? colors.urgent : colors.textSecondary }]}>{children}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  alert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    borderWidth: 1,
  },
  error: {
    backgroundColor: colors.urgentBg,
    borderColor: 'rgba(165, 70, 60, 0.2)',
  },
  info: {
    backgroundColor: colors.ivorySoft,
    borderColor: colors.border,
  },
  text: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
  },
})
