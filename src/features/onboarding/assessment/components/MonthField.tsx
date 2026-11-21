import React, { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { CalendarDays } from 'lucide-react-native'
import { BottomSheet } from '../../../../components/ui/BottomSheet'
import { FieldShell } from '../../../../components/ui/FieldShell'
import { controlStyles } from '../../../../components/ui/TextField'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const FULL_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const YEARS_BACK = 60

interface MonthFieldProps {
  label: string
  /** YYYY-MM or empty. */
  value: string
  onChange: (value: string) => void
  error?: string
}

const display = (value: string) => {
  const [year, month] = value.split('-').map(Number)
  return year && month ? `${FULL_MONTHS[month - 1]} ${year}` : null
}

/** A month and year, never in the future, chosen from a sheet. Stored as YYYY-MM like the website. */
export function MonthField({ label, value, onChange, error }: MonthFieldProps) {
  const now = new Date()
  const thisYear = now.getFullYear()
  const thisMonth = now.getMonth() + 1
  const [open, setOpen] = useState(false)
  const [year, setYear] = useState(() => Number(value.split('-')[0]) || thisYear)
  const shown = display(value)

  const choose = (month: number) => {
    onChange(`${year}-${String(month).padStart(2, '0')}`)
    setOpen(false)
  }

  return (
    <FieldShell label={label} error={error}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${shown ?? 'not set'}`}
          onPress={() => setOpen(true)}
          style={[controlStyles.control, open && controlStyles.focused, Boolean(error) && controlStyles.invalid, styles.trigger]}
        >
          <Text style={[styles.value, !shown && styles.placeholder]}>{shown ?? 'Choose month'}</Text>
          <CalendarDays size={18} color={open ? colors.gold : colors.textSecondary} />
        </Pressable>
        {value ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Clear ${label}`} onPress={() => onChange('')} hitSlop={8}>
            <Text style={styles.clear}>Clear</Text>
          </Pressable>
        ) : null}
      </View>

      <BottomSheet visible={open} title={label} onClose={() => setOpen(false)}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.years}>
          {Array.from({ length: YEARS_BACK + 1 }, (_, i) => thisYear - i).map((option) => (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: option === year }}
              onPress={() => setYear(option)}
              style={[styles.year, option === year && styles.yearActive]}
            >
              <Text style={[styles.yearText, option === year && styles.activeText]}>{option}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.months}>
          {MONTHS.map((name, index) => {
            const month = index + 1
            const future = year === thisYear && month > thisMonth
            const active = value === `${year}-${String(month).padStart(2, '0')}`
            return (
              <View key={name} style={styles.monthCell}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${FULL_MONTHS[index]} ${year}`}
                  accessibilityState={{ disabled: future, selected: active }}
                  disabled={future}
                  onPress={() => choose(month)}
                  style={({ pressed }) => [styles.month, active && styles.yearActive, pressed && styles.pressed, future && styles.future]}
                >
                  <Text style={[styles.monthText, active && styles.activeText]}>{name}</Text>
                </Pressable>
              </View>
            )
          })}
        </View>
      </BottomSheet>
    </FieldShell>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  trigger: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: space[4],
  },
  value: {
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.text,
  },
  placeholder: {
    color: colors.textMuted,
  },
  clear: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.gold,
  },
  years: {
    gap: space[2],
    paddingHorizontal: space[5],
    paddingVertical: space[4],
  },
  year: {
    paddingVertical: space[2],
    paddingHorizontal: space[4],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  yearActive: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  yearText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  activeText: {
    color: colors.textOnTeal,
  },
  months: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: space[4],
    paddingBottom: space[2],
  },
  monthCell: {
    width: '25%',
    padding: space[1],
  },
  month: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  monthText: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  future: {
    opacity: 0.35,
  },
})
