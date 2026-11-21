import React from 'react'
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'
import { colors, fonts, space, text } from '../../../theme/tokens'
import { useKeyboardAware } from '../KeyboardAwareScrollView'
import { formStyles } from './formStyles'

interface FormNotesProps extends Omit<TextInputProps, 'style' | 'multiline'> {
  label: string
  error?: string | null
}

/** A few lines of free text, label above, inside a form group. */
export function FormNotes({ label, error, onFocus, ...props }: FormNotesProps) {
  const keyboardAware = useKeyboardAware()
  return (
    <View style={styles.notes}>
      <Text style={[styles.label, error ? formStyles.labelError : null]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.gold}
        cursorColor={colors.teal}
        multiline
        textAlignVertical="top"
        onFocus={(event) => {
          keyboardAware?.revealFocused()
          onFocus?.(event)
        }}
        style={styles.input}
        {...props}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  notes: {
    gap: space[1],
    paddingTop: space[3],
    paddingHorizontal: space[4],
    paddingBottom: space[2],
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  input: {
    minHeight: 72,
    maxHeight: 160,
    paddingVertical: space[1],
    paddingHorizontal: 0,
    fontFamily: fonts.sans,
    fontSize: text.md,
    lineHeight: 21,
    color: colors.text,
  },
  error: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.urgent,
  },
})
