import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { colors, fonts } from '../../theme/tokens'

/**
 * The HELIXA monogram: a serif "H" in the wordmark's typeface inside a gold ring.
 * Cormorant's capitals sit at the centre of its line box, so no offset is needed.
 */
export function Emblem({ size = 32 }: { size?: number }) {
  const fontSize = Math.round(size * 0.56)

  return (
    <View
      style={[styles.disc, { width: size, height: size, borderRadius: size / 2 }]}
      accessibilityRole="image"
      accessibilityLabel="HELIXA"
    >
      <Text
        style={[styles.letter, { fontSize, lineHeight: Math.ceil(fontSize * 1.24) }]}
        allowFontScaling={false}
        importantForAccessibility="no"
      >
        H
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  disc: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
  },
  letter: {
    fontFamily: fonts.serifMedium,
    color: colors.teal,
    includeFontPadding: false,
    textAlign: 'center',
  },
})
