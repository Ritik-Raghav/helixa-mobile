import React, { forwardRef, useState, type ComponentRef, type ReactNode } from 'react'
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native'
import { Eye, EyeOff } from 'lucide-react-native'
import { colors } from '../../../theme/tokens'
import { useKeyboardAware } from '../KeyboardAwareScrollView'
import { formStyles } from './formStyles'

export type FormInputHandle = ComponentRef<typeof TextInput>

interface FormFieldProps extends Omit<TextInputProps, 'style' | 'secureTextEntry'> {
  label: string
  error?: string | null
  /** A password: hidden, with a show/hide button. */
  secure?: boolean
  /** Read-only value, shown in the input's place. */
  readOnly?: boolean
  /** Something small at the end of the row, e.g. a "verified" mark. */
  accessory?: ReactNode
}

/** One row: label on the left, the input on the right, the error under it. */
export const FormField = forwardRef<FormInputHandle, FormFieldProps>(function FormFieldInner(
  { label, error, secure = false, readOnly = false, accessory, value, onFocus, ...props },
  ref,
) {
  const [hidden, setHidden] = useState(true)
  const keyboardAware = useKeyboardAware()
  const EyeIcon = hidden ? Eye : EyeOff

  return (
    <View>
      <View style={formStyles.row}>
        <Text style={[formStyles.label, error ? formStyles.labelError : null]} numberOfLines={2}>
          {label}
        </Text>
        {readOnly ? (
          <Text style={[formStyles.input, formStyles.readOnly]} numberOfLines={1}>
            {value}
          </Text>
        ) : (
          <TextInput
            ref={ref}
            value={value}
            accessibilityLabel={label}
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.gold}
            cursorColor={colors.teal}
            secureTextEntry={secure && hidden}
            onFocus={(event) => {
              keyboardAware?.revealFocused()
              onFocus?.(event)
            }}
            style={formStyles.input}
            {...props}
          />
        )}
        {secure && !readOnly ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden((current) => !current)}
            hitSlop={10}
          >
            <EyeIcon size={18} color={colors.textMuted} strokeWidth={1.8} />
          </Pressable>
        ) : null}
        {accessory}
      </View>
      {error ? (
        <Text style={[formStyles.note, formStyles.error]} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  )
})
