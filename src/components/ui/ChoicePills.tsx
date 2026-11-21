import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Check } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../theme/tokens'
export interface ChoiceOption {
  value: string
  label: string
  /** Selecting it clears every other option (e.g. "None of these"). */
  exclusive?: boolean
}

interface ChoicePillsProps {
  options: readonly ChoiceOption[]
  /** Single choice: one value or null. Multiple choice: the selected values. */
  selected: readonly string[]
  multiple?: boolean
  invalid?: boolean
  onChange: (next: string[]) => void
}

/** Pill buttons for single and multiple choice. An `exclusive` option ("None of these") clears the others. */
export function ChoicePills({ options, selected, multiple = false, invalid = false, onChange }: ChoicePillsProps) {
  const exclusive = new Set(options.filter((option) => option.exclusive).map((option) => option.value))

  const press = (value: string) => {
    if (!multiple) return onChange([value])
    if (selected.includes(value)) return onChange(selected.filter((v) => v !== value))
    if (exclusive.has(value)) return onChange([value])
    onChange([...selected.filter((v) => !exclusive.has(v)), value])
  }

  return (
    <View style={styles.pills} accessibilityRole={multiple ? undefined : 'radiogroup'}>
      {options.map((option) => {
        const active = selected.includes(option.value)
        return (
          <Pressable
            key={option.value}
            accessibilityRole={multiple ? 'checkbox' : 'radio'}
            accessibilityState={multiple ? { checked: active } : { selected: active }}
            accessibilityLabel={option.label}
            onPress={() => press(option.value)}
            style={({ pressed }) => [
              styles.pill,
              invalid && !active && styles.invalid,
              active && styles.active,
              pressed && styles.pressed,
            ]}
          >
            {multiple ? (
              <View style={[styles.box, active && styles.boxActive]}>
                {active && <Check size={12} strokeWidth={3} color={colors.teal} />}
              </View>
            ) : (
              <View style={[styles.radio, active && styles.radioActive]}>{active && <View style={styles.dot} />}</View>
            )}
            <Text style={[styles.label, active && styles.labelActive]}>{option.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: 46,
    maxWidth: '100%',
    paddingVertical: space[2],
    paddingLeft: space[3],
    paddingRight: space[4],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.ivorySoft,
  },
  invalid: {
    borderColor: 'rgba(165, 70, 60, 0.35)',
  },
  active: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  box: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.goldLight,
    borderRadius: 5,
    backgroundColor: colors.surface,
  },
  boxActive: {
    borderColor: colors.ivory,
    backgroundColor: colors.ivory,
  },
  radio: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.goldLight,
    borderRadius: 9,
    backgroundColor: colors.surface,
  },
  radioActive: {
    borderColor: colors.ivory,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.teal,
  },
  label: {
    flexShrink: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    lineHeight: 19,
    color: colors.text,
  },
  labelActive: {
    color: colors.textOnTeal,
  },
})
