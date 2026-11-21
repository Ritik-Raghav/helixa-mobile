import React from 'react'
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'
import { colors, fonts, radius, space, text } from '../../theme/tokens'

interface ChipProps {
  children: string
  /** The chip keeps to its own width at the start of a column; a centred layout passes `{ alignSelf: 'center' }`. */
  style?: StyleProp<ViewStyle>
}

export function Chip({ children, style }: ChipProps) {
  return (
    <View style={[styles.chip, style]}>
      <View style={styles.dot} />
      <Text style={styles.label}>{children}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[2],
    paddingVertical: 5,
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: 'rgba(231, 223, 211, 0.85)',
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.teal,
  },
})
