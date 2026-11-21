import React, { useEffect, useRef } from 'react'
import { Animated, Pressable, StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { colors, duration, fonts, radius, space, text } from '../../theme/tokens'

interface CheckboxProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  invalid?: boolean
  labelStyle?: StyleProp<TextStyle>
}

export function Checkbox({ checked, onChange, label, invalid = false, labelStyle }: CheckboxProps) {
  const progress = useRef(new Animated.Value(checked ? 1 : 0)).current

  useEffect(() => {
    Animated.timing(progress, { toValue: checked ? 1 : 0, duration: duration.base, useNativeDriver: true }).start()
  }, [checked, progress])

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={() => onChange(!checked)}
      style={styles.row}
      hitSlop={4}
    >
      {({ pressed }) => (
        <>
          <Animated.View
            style={[
              styles.box,
              invalid && !checked && styles.invalid,
              checked && styles.checked,
              { transform: [{ scale: pressed ? 0.92 : 1 }] },
            ]}
          >
            <Animated.View style={{ opacity: progress, transform: [{ scale: progress }] }}>
              <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  stroke={colors.textOnTeal}
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </Animated.View>
          </Animated.View>
          <Text style={[styles.label, labelStyle]}>{label}</Text>
        </>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
    paddingVertical: space[2],
    minHeight: 44,
  },
  box: {
    width: 22,
    height: 22,
    marginTop: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.goldLight,
    borderRadius: radius.sm - 2,
    backgroundColor: colors.surface,
  },
  checked: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  invalid: {
    borderColor: colors.urgent,
  },
  label: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 22,
    color: colors.text,
  },
})
