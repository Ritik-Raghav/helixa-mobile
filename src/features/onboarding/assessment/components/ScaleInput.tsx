import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, fonts, radius, space } from '../../../../theme/tokens'
import type { ChoiceOption } from '../model/types'
import { ChoicePills } from '../../../../components/ui/ChoicePills'

interface ScaleInputProps {
  options: readonly ChoiceOption[]
  value: string | null
  invalid?: boolean
  onChange: (value: string) => void
}

const isStep = (option: ChoiceOption) => /^\d+$/.test(option.value)

/** An ordered 1–5 rating as equal-width steps; other options ("Prefer not to answer") follow as pills. */
export function ScaleInput({ options, value, invalid = false, onChange }: ScaleInputProps) {
  const steps = options.filter(isStep)
  const extras = options.filter((option) => !isStep(option))

  return (
    <View style={styles.wrapper}>
      <View style={styles.row} accessibilityRole="radiogroup">
        {steps.map((option) => {
          const active = value === option.value
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${option.value} of ${steps.length}, ${option.label}`}
              onPress={() => onChange(option.value)}
              style={({ pressed }) => [
                styles.step,
                invalid && !active && styles.invalid,
                active && styles.active,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.number, active && styles.textActive]}>{option.value}</Text>
              <Text style={[styles.caption, active && styles.textActive]} numberOfLines={2}>
                {option.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
      {extras.length > 0 && (
        <ChoicePills options={extras} selected={value ? [value] : []} onChange={([next]) => onChange(next)} />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    gap: space[3],
  },
  row: {
    flexDirection: 'row',
    gap: space[1] + 2,
  },
  step: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    minHeight: 72,
    paddingVertical: space[3],
    paddingHorizontal: 2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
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
    transform: [{ scale: 0.96 }],
  },
  number: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    color: colors.teal,
  },
  caption: {
    fontFamily: fonts.sansMedium,
    fontSize: 10.5,
    lineHeight: 13,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  textActive: {
    color: colors.textOnTeal,
  },
})
