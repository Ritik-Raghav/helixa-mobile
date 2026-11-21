import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, fonts, radius, space } from '../../../theme/tokens'
import { addDays, sameDay, startOfDay, weekdayShort } from '../model/dates'

interface DayStripProps {
  weekStart: Date
  selected: Date
  /** Days (local midnight, as time values) that have at least one item. */
  busy: Set<number>
  onSelect: (day: Date) => void
}

/** Monday to Sunday: caps weekday over the date; a gold dot marks days with appointments; today is underlined in gold. */
export function DayStrip({ weekStart, selected, busy, onSelect }: DayStripProps) {
  const today = startOfDay(new Date())
  return (
    <View style={styles.strip} accessibilityRole="tablist">
      {Array.from({ length: 7 }, (_, index) => {
        const day = addDays(weekStart, index)
        const active = sameDay(day, selected)
        const isToday = sameDay(day, today)
        return (
          <Pressable
            key={index}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${weekdayShort(day)} ${day.getDate()}${busy.has(day.getTime()) ? ', has appointments' : ''}`}
            onPress={() => onSelect(day)}
            style={({ pressed }) => [styles.day, active && styles.active, pressed && !active && styles.pressed]}
          >
            <Text style={[styles.weekday, active && styles.weekdayActive]}>{weekdayShort(day)}</Text>
            <Text style={[styles.date, active && styles.dateActive, isToday && !active && styles.today]}>{day.getDate()}</Text>
            <View style={[styles.dot, busy.has(day.getTime()) && (active ? styles.dotActive : styles.dotOn)]} />
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    gap: space[1],
  },
  day: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: space[2],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  active: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  pressed: {
    borderColor: colors.gold,
  },
  weekday: {
    fontFamily: fonts.sansBold,
    fontSize: 9.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  weekdayActive: {
    color: colors.goldLight,
  },
  date: {
    fontFamily: fonts.serif,
    fontSize: 20,
    lineHeight: 24,
    color: colors.teal,
  },
  dateActive: {
    color: colors.textOnTeal,
  },
  today: {
    textDecorationLine: 'underline',
    textDecorationColor: colors.gold,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'transparent',
  },
  dotOn: {
    backgroundColor: colors.gold,
  },
  dotActive: {
    backgroundColor: colors.goldLight,
  },
})
