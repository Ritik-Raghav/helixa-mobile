import React, { forwardRef, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'
import { ChevronDown } from 'lucide-react-native'
import { colors, fonts, space } from '../../theme/tokens'
import { BottomSheet } from './BottomSheet'
import { FieldShell } from './FieldShell'
import { useKeyboardAware } from './KeyboardAwareScrollView'
import { OptionList, type Option } from './OptionList'
import { controlStyles, type TextInputHandle } from './TextField'

interface PhoneFieldProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  label: string
  dialCodeOptions: readonly Option[]
  dialCode: string
  dialCodeLabel: string
  onDialCodeChange: (value: string) => void
  number: string
  onNumberChange: (value: string) => void
  error?: string
}

export const PhoneField = forwardRef<TextInputHandle, PhoneFieldProps>(function PhoneFieldInner(
  { label, dialCodeOptions, dialCode, dialCodeLabel, onDialCodeChange, number, onNumberChange, error, onFocus, onBlur, ...inputProps },
  ref,
) {
  const [focused, setFocused] = useState(false)
  const [open, setOpen] = useState(false)
  const keyboardAware = useKeyboardAware()

  return (
    <FieldShell label={label} error={error}>
      <View style={[controlStyles.control, (focused || open) && controlStyles.focused, Boolean(error) && controlStyles.invalid]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Dialling code ${dialCodeLabel}`}
          onPress={() => setOpen(true)}
          style={styles.dial}
        >
          <Text style={styles.dialText}>{dialCodeLabel}</Text>
          <ChevronDown size={16} color={open ? colors.gold : colors.textSecondary} />
        </Pressable>
        <View style={styles.divider} />
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          value={number}
          onChangeText={onNumberChange}
          keyboardType="phone-pad"
          autoComplete="tel-national"
          textContentType="telephoneNumber"
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.gold}
          cursorColor={colors.teal}
          style={styles.input}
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
      </View>
      <BottomSheet visible={open} title="Dialling code" onClose={() => setOpen(false)}>
        <OptionList
          options={dialCodeOptions}
          selected={dialCode}
          onSelect={(value) => {
            onDialCodeChange(value)
            setOpen(false)
          }}
        />
      </BottomSheet>
    </FieldShell>
  )
})

const styles = StyleSheet.create({
  dial: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    paddingLeft: space[4],
    paddingRight: space[3],
  },
  dialText: {
    fontFamily: fonts.sansMedium,
    fontSize: 16,
    color: colors.text,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: colors.border,
  },
  input: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: space[4],
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.text,
  },
})
