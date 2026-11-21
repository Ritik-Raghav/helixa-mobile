import React, { useState } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'
import { useKeyboardAware } from '../../../../components/ui/KeyboardAwareScrollView'
import { controlStyles } from '../../../../components/ui/TextField'
import { colors, fonts, space, text } from '../../../../theme/tokens'

interface TextAnswerProps {
  value: string
  onChange: (value: string) => void
  multiline?: boolean
  maxLength?: number
  placeholder?: string
  accessibilityLabel: string
  invalid?: boolean
}

/** Short or long free text. Long answers grow with their content and show a character count near the limit. */
export function TextAnswer({ value, onChange, multiline = false, maxLength, placeholder, accessibilityLabel, invalid }: TextAnswerProps) {
  const [focused, setFocused] = useState(false)
  const keyboardAware = useKeyboardAware()
  const showCount = multiline && maxLength !== undefined && value.length > maxLength * 0.8

  return (
    <View style={styles.wrapper}>
      <View style={[controlStyles.control, multiline && styles.multiline, focused && controlStyles.focused, invalid && controlStyles.invalid]}>
        <TextInput
          value={value}
          onChangeText={onChange}
          multiline={multiline}
          maxLength={maxLength}
          placeholder={placeholder ?? (multiline ? 'Type your answer' : undefined)}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.gold}
          cursorColor={colors.teal}
          accessibilityLabel={accessibilityLabel}
          textAlignVertical={multiline ? 'top' : 'center'}
          autoCapitalize="sentences"
          onFocus={() => {
            setFocused(true)
            keyboardAware?.revealFocused()
          }}
          onBlur={() => setFocused(false)}
          style={[styles.input, multiline && styles.inputMultiline]}
        />
      </View>
      {showCount && <Text style={styles.count}>{`${value.length} / ${maxLength}`}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    gap: space[1],
  },
  multiline: {
    alignItems: 'flex-start',
  },
  input: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: space[4],
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.text,
  },
  inputMultiline: {
    minHeight: 120,
    paddingTop: space[3],
    paddingBottom: space[3],
    lineHeight: 22,
  },
  count: {
    alignSelf: 'flex-end',
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
})
