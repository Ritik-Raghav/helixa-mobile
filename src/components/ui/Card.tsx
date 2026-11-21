import React, { type ReactNode } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import { colors, radius, shadow, space } from '../../theme/tokens'

interface CardProps {
  /** Gold hairline across the top, for the main card on a screen. */
  accent?: boolean
  style?: ViewStyle
  children: ReactNode
}

export function Card({ accent = false, style, children }: CardProps) {
  return (
    <View style={[styles.card, shadow.card, style]}>
      {accent && <View style={styles.accent} />}
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    padding: space[6],
    paddingTop: space[8],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    top: 0,
    left: '20%',
    right: '20%',
    height: 2,
    backgroundColor: colors.gold,
    opacity: 0.75,
  },
})
