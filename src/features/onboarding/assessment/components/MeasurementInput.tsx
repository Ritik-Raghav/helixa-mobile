import React, { useRef, useState, type ComponentRef } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { useKeyboardAware } from '../../../../components/ui/KeyboardAwareScrollView'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'

type Measure = 'height' | 'weight'
type System = 'metric' | 'imperial'

/** Values are always stored in cm / kg; imperial is converted as you type. Same rules as the website. */
const UNITS = {
  height: { metric: ['cm'], imperial: ['ft', 'in'], labels: { metric: 'cm', imperial: 'ft · in' }, range: [100, 250] },
  weight: { metric: ['kg'], imperial: ['st', 'lb'], labels: { metric: 'kg', imperial: 'st · lb' }, range: [30, 300] },
} as const

const CM_PER_IN = 2.54
const KG_PER_LB = 0.45359237

function toParts(measure: Measure, system: System, value: number | null): string[] {
  if (value === null) return system === 'metric' ? [''] : ['', '']
  if (system === 'metric') return [String(Math.round(value * 10) / 10)]
  if (measure === 'height') {
    const inches = Math.round(value / CM_PER_IN)
    return [String(Math.floor(inches / 12)), String(inches % 12)]
  }
  const pounds = Math.round(value / KG_PER_LB)
  return [String(Math.floor(pounds / 14)), String(pounds % 14)]
}

function fromParts(measure: Measure, system: System, parts: string[]): number | null {
  if (parts.every((p) => p.trim() === '')) return null
  const nums = parts.map((p) => (p.trim() === '' ? 0 : Number(p)))
  if (nums.some((n) => Number.isNaN(n) || n < 0)) return null
  const metric =
    system === 'metric'
      ? nums[0]
      : measure === 'height'
        ? (nums[0] * 12 + nums[1]) * CM_PER_IN
        : (nums[0] * 14 + nums[1]) * KG_PER_LB
  const [min, max] = UNITS[measure].range
  return metric >= min && metric <= max ? Math.round(metric * 10) / 10 : null
}

interface MeasurementInputProps {
  measure: Measure
  value: number | null
  onChange: (value: number | null) => void
  accessibilityLabel: string
  invalid?: boolean
}

/** Height or weight with a metric / imperial switch. */
export function MeasurementInput({ measure, value, onChange, accessibilityLabel, invalid }: MeasurementInputProps) {
  const [system, setSystem] = useState<System>('metric')
  const [parts, setParts] = useState(() => toParts(measure, 'metric', value))
  const [focused, setFocused] = useState<number | null>(null)
  const keyboardAware = useKeyboardAware()
  const inputs = useRef<Array<ComponentRef<typeof TextInput> | null>>([])
  const units = UNITS[measure][system]
  const outOfRange = parts.some((p) => p.trim() !== '') && fromParts(measure, system, parts) === null
  const [min, max] = UNITS[measure].range

  const switchTo = (next: System) => {
    if (next === system) return
    setSystem(next)
    setParts(toParts(measure, next, value))
  }

  const update = (index: number, raw: string) => {
    const next = parts.map((p, i) => (i === index ? raw.replace(',', '.').replace(/[^\d.]/g, '') : p))
    setParts(next)
    onChange(fromParts(measure, system, next))
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.segment} accessibilityRole="radiogroup">
        {(['metric', 'imperial'] as const).map((option) => (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ selected: system === option }}
            onPress={() => switchTo(option)}
            style={[styles.segmentButton, system === option && styles.segmentActive]}
          >
            <Text style={[styles.segmentText, system === option && styles.segmentTextActive]}>
              {UNITS[measure].labels[option]}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.inputs}>
        {units.map((unit, index) => (
          <Pressable
            key={unit}
            onPress={() => inputs.current[index]?.focus()}
            accessible={false}
            style={[styles.field, focused === index && styles.focused, (invalid || outOfRange) && styles.invalid]}
          >
            <TextInput
              ref={(node) => {
                inputs.current[index] = node
              }}
              value={parts[index] ?? ''}
              onChangeText={(raw) => update(index, raw)}
              keyboardType="decimal-pad"
              accessibilityLabel={`${accessibilityLabel} in ${unit}`}
              placeholder="–"
              placeholderTextColor={colors.textMuted}
              selectionColor={colors.gold}
              cursorColor={colors.teal}
              onFocus={() => {
                setFocused(index)
                keyboardAware?.revealFocused()
              }}
              onBlur={() => setFocused(null)}
              style={styles.input}
            />
            <Text style={styles.unit}>{unit}</Text>
          </Pressable>
        ))}
      </View>
      {outOfRange && !invalid ? (
        <Text style={styles.error}>
          {`Please enter a ${measure} between ${min} and ${max} ${measure === 'height' ? 'cm' : 'kg'}.`}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    gap: space[3],
  },
  segment: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    padding: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.ivoryDeep,
  },
  segmentButton: {
    paddingVertical: space[1] + 2,
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
  },
  segmentActive: {
    backgroundColor: colors.surface,
    shadowColor: colors.teal,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  segmentText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: colors.teal,
  },
  inputs: {
    flexDirection: 'row',
    gap: space[3],
  },
  field: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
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
    flex: 1,
    paddingVertical: 0,
    fontFamily: fonts.serif,
    fontSize: 24,
    color: colors.teal,
  },
  unit: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.textSecondary,
  },
  error: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.urgent,
  },
})
