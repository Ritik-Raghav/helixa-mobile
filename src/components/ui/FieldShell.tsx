import React, { type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CircleAlert, CircleCheck } from 'lucide-react-native'
import { colors, fonts, space, text } from '../../theme/tokens'
import { type } from '../../theme/typography'

interface FieldShellProps {
  label: string
  error?: string
  success?: string
  hint?: string
  children: ReactNode
}

/** Caps label above a control, with an error, success or hint line below. */
export function FieldShell({ label, error, success, hint, children }: FieldShellProps) {
  return (
    <View style={styles.field}>
      <Text style={[type.label, styles.label]}>{label}</Text>
      {children}
      {error ? (
        <View style={styles.message} accessibilityLiveRegion="polite">
          <CircleAlert size={14} color={colors.urgent} />
          <Text style={[styles.messageText, styles.error]}>{error}</Text>
        </View>
      ) : success ? (
        <View style={styles.message}>
          <CircleCheck size={14} color={colors.success} />
          <Text style={[styles.messageText, styles.success]}>{success}</Text>
        </View>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  field: {
    gap: space[2],
  },
  label: {
    marginLeft: 2,
  },
  message: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  messageText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.xs,
  },
  error: {
    color: colors.urgent,
  },
  success: {
    color: colors.success,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
})
