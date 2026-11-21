import React, { forwardRef, useState, type ReactNode } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'
import { ChevronDown } from 'lucide-react-native'
import { colors, fonts, space, text } from '../../../theme/tokens'
import { BottomSheet } from '../BottomSheet'
import { useKeyboardAware } from '../KeyboardAwareScrollView'
import { OptionList, type Option } from '../OptionList'
import type { FormInputHandle } from './FormField'
import { formStyles } from './formStyles'

interface FormPhoneProps extends Omit<TextInputProps, 'style' | 'value' | 'onChangeText'> {
  label: string
  dialCodeOptions: readonly Option[]
  dialCode: string
  /** Short label for the chosen code, e.g. "+44 UK". */
  dialCodeLabel: string
  onDialCodeChange: (value: string) => void
  number: string
  onNumberChange: (value: string) => void
  error?: string | null
  accessory?: ReactNode
}

/** A phone row: the dialling code (picked from a sheet), then the number. */
export const FormPhone = forwardRef<FormInputHandle, FormPhoneProps>(function FormPhoneInner(
  { label, dialCodeOptions, dialCode, dialCodeLabel, onDialCodeChange, number, onNumberChange, error, accessory, onFocus, ...props },
  ref,
) {
  const [open, setOpen] = useState(false)
  const keyboardAware = useKeyboardAware()

  return (
    <View>
      <View style={formStyles.row}>
        <Text style={[formStyles.label, error ? formStyles.labelError : null]}>{label}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Dialling code ${dialCodeLabel}`}
          onPress={() => setOpen(true)}
          hitSlop={{ top: 12, bottom: 12, left: 6 }}
          style={styles.dial}
        >
          <Text style={styles.dialText}>{dialCodeLabel}</Text>
          <ChevronDown size={14} color={colors.textMuted} strokeWidth={2} />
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
          onFocus={(event) => {
            keyboardAware?.revealFocused()
            onFocus?.(event)
          }}
          style={formStyles.input}
          {...props}
        />
        {accessory}
      </View>
      {error ? (
        <Text style={[formStyles.note, formStyles.error]} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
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
    </View>
  )
})

const styles = StyleSheet.create({
  dial: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  dialText: {
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    color: colors.text,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 20,
    marginLeft: -space[1],
    backgroundColor: colors.border,
  },
})
