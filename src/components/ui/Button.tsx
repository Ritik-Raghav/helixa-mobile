import React, { type ReactNode } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native'
import { colors, fonts, radius, shadow, space, text } from '../../theme/tokens'

interface ButtonProps {
  children: string
  onPress: () => void
  variant?: 'primary' | 'secondary' | 'ghost'
  loading?: boolean
  disabled?: boolean
  iconEnd?: ReactNode
  style?: ViewStyle
  accessibilityHint?: string
}

export function Button({
  children,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  iconEnd,
  style,
  accessibilityHint,
}: ButtonProps) {
  const inactive = disabled || loading
  const primary = variant === 'primary'

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        primary && !inactive && shadow.button,
        pressed && styles.pressed,
        pressed && primary && styles.primaryPressed,
        disabled && !loading && (primary ? styles.primaryDisabled : styles.disabled),
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={primary ? colors.textOnTeal : colors.teal} />
      ) : (
        <View style={styles.content}>
          <Text style={[styles.label, primary ? styles.labelOnTeal : styles.labelTeal]}>{children}</Text>
          {iconEnd}
        </View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    paddingHorizontal: space[6],
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: colors.teal,
  },
  secondary: {
    backgroundColor: colors.ivory,
    borderColor: 'rgba(184, 155, 110, 0.5)',
  },
  ghost: {
    minHeight: 44,
    backgroundColor: 'transparent',
    paddingHorizontal: space[3],
  },
  pressed: {
    transform: [{ scale: 0.985 }],
  },
  primaryPressed: {
    backgroundColor: colors.tealPressed,
  },
  disabled: {
    opacity: 0.55,
  },
  primaryDisabled: {
    backgroundColor: colors.tealDisabled,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    letterSpacing: 0.3,
  },
  labelOnTeal: {
    color: colors.textOnTeal,
  },
  labelTeal: {
    color: colors.teal,
  },
})
