import React, { useEffect, useRef, useState, type ComponentRef } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { Minus, Plus } from 'lucide-react-native'
import { useKeyboardAware } from '../../../../components/ui/KeyboardAwareScrollView'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'

interface NumberInputProps {
  value: number | null
  onChange: (value: number | null) => void
  min: number
  max: number
  step: number
  unit?: string
  accessibilityLabel: string
  invalid?: boolean
}

const decimals = (step: number) => (String(step).split('.')[1] ?? '').length
const onStep = (value: number, min: number, step: number) => Math.abs((value - min) / step - Math.round((value - min) / step)) < 1e-9

/** A number with − / + steppers; typing is allowed, and only in-range values on a step are saved. */
export function NumberInput({ value, onChange, min, max, step, unit, accessibilityLabel, invalid }: NumberInputProps) {
  const [draft, setDraft] = useState(value === null ? '' : String(value))
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null)
  const keyboardAware = useKeyboardAware()

  useEffect(() => {
    if (!focused) setDraft(value === null ? '' : String(value))
  }, [value, focused])

  const round = (n: number) => Number(n.toFixed(decimals(step)))
  const typed = draft.trim() === '' ? null : Number(draft)
  const outOfRange = typed !== null && (Number.isNaN(typed) || typed < min || typed > max || !onStep(typed, min, step))

  const commit = (raw: string) => {
    const cleaned = raw.replace(',', '.').replace(/[^\d.]/g, '')
    setDraft(cleaned)
    if (cleaned === '') return onChange(null)
    const n = Number(cleaned)
    onChange(!Number.isNaN(n) && n >= min && n <= max && onStep(n, min, step) ? n : null)
  }

  const nudge = (direction: 1 | -1) => {
    const base = value ?? (direction > 0 ? min - step : max + step)
    const next = round(Math.min(max, Math.max(min, base + direction * step)))
    setDraft(String(next))
    onChange(next)
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${accessibilityLabel}`}
          disabled={value !== null && value <= min}
          onPress={() => nudge(-1)}
          style={({ pressed }) => [styles.stepper, pressed && styles.pressed, value !== null && value <= min && styles.disabled]}
        >
          <Minus size={18} color={colors.teal} />
        </Pressable>
        {/* The whole box focuses the input, not just the digits in the middle. */}
        <Pressable
          onPress={() => inputRef.current?.focus()}
          accessible={false}
          style={[styles.field, focused && styles.focused, (invalid || outOfRange) && styles.invalid]}
        >
          <TextInput
            ref={inputRef}
            value={draft}
            onChangeText={commit}
            keyboardType="decimal-pad"
            accessibilityLabel={accessibilityLabel}
            placeholder="–"
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.gold}
            cursorColor={colors.teal}
            onFocus={() => {
              setFocused(true)
              keyboardAware?.revealFocused()
            }}
            onBlur={() => setFocused(false)}
            style={styles.input}
          />
          {unit ? <Text style={styles.unit}>{unit}</Text> : null}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Increase ${accessibilityLabel}`}
          disabled={value !== null && value >= max}
          onPress={() => nudge(1)}
          style={({ pressed }) => [styles.stepper, pressed && styles.pressed, value !== null && value >= max && styles.disabled]}
        >
          <Plus size={18} color={colors.teal} />
        </Pressable>
      </View>
      <Text style={[styles.range, outOfRange && !invalid && styles.rangeError]}>
        {outOfRange && !invalid ? `Please enter a number from ${min} to ${max}${step < 1 ? `, in steps of ${step}` : ''}.` : `From ${min} to ${max}${unit ? ` ${unit}` : ''}`}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    gap: space[2],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  stepper: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 26,
    backgroundColor: colors.ivorySoft,
  },
  pressed: {
    transform: [{ scale: 0.94 }],
    backgroundColor: colors.ivoryDeep,
  },
  disabled: {
    opacity: 0.4,
  },
  field: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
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
  input: {
    minWidth: 48,
    paddingVertical: 0,
    textAlign: 'center',
    fontFamily: fonts.serif,
    fontSize: 26,
    color: colors.teal,
  },
  unit: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.textSecondary,
  },
  range: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  rangeError: {
    color: colors.urgent,
  },
})
