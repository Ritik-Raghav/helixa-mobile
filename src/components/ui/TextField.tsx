import React, { forwardRef, useState, type ComponentRef, type ReactNode } from 'react'
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native'
import { colors, fonts, radius, space } from '../../theme/tokens'
import { FieldShell } from './FieldShell'
import { useKeyboardAware } from './KeyboardAwareScrollView'

export interface TextFieldProps extends TextInputProps {
  label: string
  error?: string
  success?: string
  hint?: string
  trailing?: ReactNode
}

export type TextInputHandle = ComponentRef<typeof TextInput>

export const TextField = forwardRef<TextInputHandle, TextFieldProps>(function TextFieldInner(
  { label, error, success, hint, trailing, style, onFocus, onBlur, ...inputProps },
  ref,
) {
  const [focused, setFocused] = useState(false)
  const keyboardAware = useKeyboardAware()

  return (
    <FieldShell label={label} error={error} success={success} hint={hint}>
      <View style={[controlStyles.control, focused && controlStyles.focused, Boolean(error) && controlStyles.invalid]}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.gold}
          cursorColor={colors.teal}
          style={[styles.input, style]}
          onFocus={(event) => {
            setFocused(true)
            keyboardAware?.revealFocused()
            onFocus?.(event)
          }}
          onBlur={(event) => {
            setFocused(false)
            onBlur?.(event)
          }}
          {...inputProps}
        />
        {trailing}
      </View>
    </FieldShell>
  )
})

/** Shared look for every text-like control (inputs, selects, the phone field). */
export const controlStyles = StyleSheet.create({
  control: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: 'rgba(250, 247, 242, 0.7)',
  },
  focused: {
    borderColor: colors.gold,
    backgroundColor: colors.surface,
  },
  invalid: {
    borderColor: colors.urgent,
  },
})

const styles = StyleSheet.create({
  input: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: space[4],
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.text,
  },
})
