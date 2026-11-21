import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { ChevronDown } from 'lucide-react-native'
import { colors, fonts, space, text } from '../../../theme/tokens'
import { DatePartSheet } from '../DatePartSheet'
import { DATE_PARTS, MONTHS, withPart, type DatePart, type DateParts } from '../dateParts'
import { formStyles } from './formStyles'

interface FormDateProps {
  label: string
  value: DateParts
  onChange: (value: DateParts) => void
  minAge: number
  maxAge: number
  error?: string | null
}

const PLACEHOLDERS: Record<DatePart, string> = { day: 'Day', month: 'Month', year: 'Year' }

/** Day, month and year in one row, each picked from a sheet: quicker than scrolling a calendar back decades. */
export function FormDate({ label, value, onChange, minAge, maxAge, error }: FormDateProps) {
  const [open, setOpen] = useState<DatePart | null>(null)

  const shown: Record<DatePart, string | null> = {
    day: value.day ? String(value.day) : null,
    month: value.month ? MONTHS[value.month - 1] : null,
    year: value.year ? String(value.year) : null,
  }

  return (
    <View>
      <View style={formStyles.row}>
        <Text style={[formStyles.label, error ? formStyles.labelError : null]}>{label}</Text>
        <View style={styles.parts}>
          {DATE_PARTS.map((part) => (
            <Pressable
              key={part}
              accessibilityRole="button"
              accessibilityLabel={`${PLACEHOLDERS[part]}: ${shown[part] ?? 'not chosen'}`}
              onPress={() => setOpen(part)}
              hitSlop={{ top: 14, bottom: 14 }}
              style={({ pressed }) => [styles.part, pressed && styles.pressed]}
            >
              <Text style={[styles.value, !shown[part] && formStyles.placeholder]} numberOfLines={1}>
                {shown[part] ?? PLACEHOLDERS[part]}
              </Text>
            </Pressable>
          ))}
        </View>
        <ChevronDown size={17} color={colors.textMuted} strokeWidth={1.8} />
      </View>
      {error ? (
        <Text style={[formStyles.note, formStyles.error]} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
      <DatePartSheet
        part={open}
        value={value}
        minAge={minAge}
        maxAge={maxAge}
        onSelect={(part, next) => {
          onChange(withPart(value, part, next))
          setOpen(null)
        }}
        onClose={() => setOpen(null)}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  parts: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  part: {
    paddingVertical: space[1],
    paddingHorizontal: space[2],
    borderRadius: 6,
    backgroundColor: colors.ivorySoft,
  },
  pressed: {
    backgroundColor: colors.ivoryDeep,
  },
  value: {
    fontFamily: fonts.sans,
    fontSize: text.md,
    color: colors.text,
  },
})
