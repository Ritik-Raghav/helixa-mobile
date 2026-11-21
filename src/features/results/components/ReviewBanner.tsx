import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'

/** G24: results are in and HELIXA's clinical review is under way. */
export function ReviewBanner() {
  return (
    <View style={styles.banner} accessibilityRole="summary">
      <Text style={styles.title}>Results received. HELIXA clinical review is in progress.</Text>
      <Text style={styles.text}>
        You can view your original reports now. Your HELIXA professionals' explanation will appear here once they have
        reviewed them. A consultation may follow.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    gap: space[2],
    padding: space[5],
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
    borderRadius: radius.lg,
    backgroundColor: colors.ivorySoft,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 21,
    lineHeight: 27,
    color: colors.teal,
  },
  text: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
})
