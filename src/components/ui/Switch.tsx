import React, { useEffect, useRef } from 'react'
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native'
import { colors } from '../../theme/tokens'

const TRACK_WIDTH = 44
const TRACK_HEIGHT = 26
const THUMB = 20
const INSET = 3
const TRAVEL = TRACK_WIDTH - THUMB - INSET * 2

interface SwitchProps {
  value: boolean
  onValueChange: (value: boolean) => void
  accessibilityLabel: string
  disabled?: boolean
}

/**
 * A teal track when on, an ivory track with a gold hairline when off. Both the thumb and the teal fill
 * animate on the native thread (transform and opacity only), so the switch stays smooth while the app is busy.
 */
export function Switch({ value, onValueChange, accessibilityLabel, disabled = false }: SwitchProps) {
  const progress = useRef(new Animated.Value(value ? 1 : 0)).current

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: value ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    })
    animation.start()
    return () => animation.stop()
  }, [value, progress])

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      onPress={() => onValueChange(!value)}
      disabled={disabled}
      hitSlop={10}
      style={disabled ? styles.disabled : undefined}
    >
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { opacity: progress }]} />
        <Animated.View
          style={[styles.thumb, { transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, TRAVEL] }) }] }]}
        />
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  disabled: {
    opacity: 0.5,
  },
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: TRACK_HEIGHT / 2,
    backgroundColor: colors.ivoryDeep,
  },
  fill: {
    position: 'absolute',
    top: -1,
    right: -1,
    bottom: -1,
    left: -1,
    borderRadius: TRACK_HEIGHT / 2,
    backgroundColor: colors.teal,
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    marginLeft: INSET - 1,
    borderRadius: THUMB / 2,
    backgroundColor: colors.surface,
    elevation: 2,
  },
})
