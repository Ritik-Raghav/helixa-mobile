import React, { useEffect, useRef } from 'react'
import { AccessibilityInfo, Animated, StyleSheet, View } from 'react-native'
import { colors, radius, space } from '../../theme/tokens'

/** A softly pulsing placeholder card while a step's content loads. */
export function SkeletonCard({ label = 'Loading' }: { label?: string }) {
  const pulse = useRef(new Animated.Value(0.55)).current

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced) return
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0.55, duration: 700, useNativeDriver: true }),
        ]),
      )
      loop.start()
    })
    return () => loop?.stop()
  }, [pulse])

  return (
    <Animated.View style={[styles.card, { opacity: pulse }]} accessibilityLabel={label}>
      <View style={[styles.line, styles.heading]} />
      <View style={[styles.line, styles.short]} />
      {[0, 1, 2, 3].map((row) => (
        <View key={row} style={styles.item}>
          <View style={styles.box} />
          <View style={styles.itemLines}>
            <View style={styles.line} />
            <View style={[styles.line, styles.short]} />
          </View>
        </View>
      ))}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space[4],
    padding: space[6],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  line: {
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.ivoryDeep,
  },
  heading: {
    width: '60%',
    height: 22,
    borderRadius: 8,
  },
  short: {
    width: '45%',
  },
  item: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.ivorySoft,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: colors.ivoryDeep,
  },
  itemLines: {
    flex: 1,
    gap: space[2],
  },
})
