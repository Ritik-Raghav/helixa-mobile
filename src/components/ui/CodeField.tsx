import React, { useEffect, useRef, useState, type ComponentRef } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { colors, fonts, radius, space } from '../../theme/tokens'

interface CodeFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  length?: number
  invalid?: boolean
  disabled?: boolean
  autoFocus?: boolean
}

/**
 * One-time code as separate boxes over a single hidden input, so Android can offer the code
 * from the text message (autoComplete "sms-otp") and pasting a whole code works.
 */
export function CodeField({ label, value, onChange, length = 6, invalid = false, disabled = false, autoFocus = false }: CodeFieldProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null)
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!autoFocus) return
    const timer = setTimeout(() => inputRef.current?.focus(), 250)
    return () => clearTimeout(timer)
  }, [autoFocus])

  const active = Math.min(value.length, length - 1)

  return (
    <Pressable
      accessible={false}
      onPress={() => inputRef.current?.focus()}
      disabled={disabled}
      style={styles.wrap}
    >
      <View style={styles.row} pointerEvents="none">
        {Array.from({ length }, (_, index) => (
          <View
            key={index}
            style={[
              styles.box,
              Boolean(value[index]) && styles.filled,
              focused && index === active && styles.focused,
              invalid && styles.invalid,
              disabled && styles.disabled,
            ]}
          >
            <Text style={styles.digit}>{value[index] ?? ''}</Text>
          </View>
        ))}
      </View>
      <TextInput
        ref={inputRef}
        accessibilityLabel={label}
        value={value}
        onChangeText={(next) => onChange(next.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
        importantForAutofill="yes"
        maxLength={length}
        editable={!disabled}
        caretHidden
        contextMenuHidden={false}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.hidden}
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
  },
  row: {
    flexDirection: 'row',
    gap: space[2],
  },
  box: {
    flex: 1,
    height: 52,
    maxWidth: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: 'rgba(250, 247, 242, 0.7)',
  },
  filled: {
    backgroundColor: colors.surface,
  },
  focused: {
    borderColor: colors.gold,
    backgroundColor: colors.surface,
  },
  invalid: {
    borderColor: colors.urgent,
  },
  disabled: {
    opacity: 0.55,
  },
  digit: {
    fontFamily: fonts.sansMedium,
    fontSize: 20,
    color: colors.text,
  },
  hidden: {
    ...StyleSheet.absoluteFill,
    opacity: 0,
    color: 'transparent',
  },
})
