import React from 'react'
import { StyleSheet, Text, type TextStyle } from 'react-native'
import { colors, fonts } from '../../theme/tokens'

interface WordmarkProps {
  size?: 'sm' | 'hero'
  tone?: 'teal' | 'ivory'
  style?: TextStyle
}

export function Wordmark({ size = 'sm', tone = 'teal', style }: WordmarkProps) {
  return (
    <Text
      accessibilityRole="header"
      style={[styles.base, size === 'hero' ? styles.hero : styles.sm, tone === 'ivory' && styles.ivory, style]}
    >
      HELIXA
    </Text>
  )
}

const styles = StyleSheet.create({
  base: {
    color: colors.teal,
    includeFontPadding: false,
  },
  sm: {
    fontFamily: fonts.serif,
    fontSize: 20,
    letterSpacing: 4.8,
  },
  hero: {
    fontFamily: fonts.serifLight,
    fontSize: 58,
    letterSpacing: 8,
    lineHeight: 62,
  },
  ivory: {
    color: colors.textOnTeal,
  },
})
