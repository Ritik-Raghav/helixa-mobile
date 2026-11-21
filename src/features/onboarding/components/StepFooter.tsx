import React, { type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, fonts, space, text } from '../../../theme/tokens'

export const STEP_FOOTER_HEIGHT = 132

interface StepFooterProps {
  note?: string
  icon?: ReactNode
  children: ReactNode
}

/** Pinned to the bottom of a step: a short reassurance and the primary action, always in reach. */
export function StepFooter({ note, icon, children }: StepFooterProps) {
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.footer, { paddingBottom: insets.bottom + space[4] }]}>
      {note ? (
        <View style={styles.note}>
          {icon}
          <Text style={styles.noteText}>{note}</Text>
        </View>
      ) : null}
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    gap: space[3],
    paddingTop: space[4],
    paddingHorizontal: space[5],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.ivory,
    shadowColor: colors.teal,
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -6 },
    elevation: 8,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
  },
  noteText: {
    flexShrink: 1,
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
})
