import { StyleSheet } from 'react-native'
import { colors, fonts, text } from './tokens'

export const type = StyleSheet.create({
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 2.9,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.text,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 43,
    letterSpacing: -0.3,
    color: colors.teal,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: text.md,
    lineHeight: 24,
    color: colors.text,
  },
  description: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 23,
    color: colors.textSecondary,
  },
  finePrint: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textMuted,
  },
})
