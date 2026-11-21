import React, { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Check } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { dayParts, formatTime, partOfDay } from '../model/status'
import type { SlotDay } from '../model/types'

interface SlotPickerProps {
  days: SlotDay[]
  value: string | null
  onChange: (startsAt: string) => void
}

const PARTS = ['Morning', 'Afternoon', 'Evening'] as const

/** A scrolling strip of days (caps weekday and month, serif date), then that day's times grouped by part of the day. */
export function SlotPicker({ days, value, onChange }: SlotPickerProps) {
  const [dayIndex, setDayIndex] = useState(() => Math.max(0, days.findIndex((day) => day.slots.some((slot) => slot.startsAt === value))))
  const day = days[Math.min(dayIndex, days.length - 1)]

  return (
    <View style={styles.picker}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.days} accessibilityRole="tablist">
        {days.map((item, index) => {
          const parts = dayParts(item.date)
          const active = index === dayIndex
          return (
            <Pressable
              key={item.date}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${parts.weekday} ${parts.day} ${parts.month}, ${item.slots.length} times`}
              onPress={() => setDayIndex(index)}
              style={[styles.day, active && styles.dayActive]}
            >
              <Text style={[styles.dayCaps, active && styles.dayCapsActive]}>{parts.weekday}</Text>
              <Text style={[styles.dayNumber, active && styles.dayNumberActive]}>{parts.day}</Text>
              <Text style={[styles.dayCaps, active && styles.dayCapsActive]}>{parts.month}</Text>
            </Pressable>
          )
        })}
      </ScrollView>

      {day
        ? PARTS.map((part) => {
            const slots = day.slots.filter((slot) => partOfDay(slot.startsAt) === part)
            if (!slots.length) return null
            return (
              <View key={part} style={styles.group}>
                <Text style={styles.groupTitle}>{part}</Text>
                <View style={styles.times}>
                  {slots.map((slot) => {
                    const selected = slot.startsAt === value
                    return (
                      <Pressable
                        key={slot.startsAt}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        onPress={() => onChange(slot.startsAt)}
                        style={({ pressed }) => [styles.time, selected && styles.timeActive, pressed && !selected && styles.pressed]}
                      >
                        {selected ? <Check size={13} color={colors.goldLight} strokeWidth={2.6} /> : null}
                        <Text style={[styles.timeText, selected && styles.timeTextActive]}>{formatTime(slot.startsAt)}</Text>
                      </Pressable>
                    )
                  })}
                </View>
              </View>
            )
          })
        : null}
    </View>
  )
}

const styles = StyleSheet.create({
  picker: {
    gap: space[4],
  },
  days: {
    gap: space[2],
  },
  day: {
    width: 62,
    alignItems: 'center',
    gap: 2,
    paddingVertical: space[2],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  dayActive: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  dayCaps: {
    fontFamily: fonts.sansBold,
    fontSize: 9.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  dayCapsActive: {
    color: colors.goldLight,
  },
  dayNumber: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 26,
    color: colors.teal,
  },
  dayNumberActive: {
    color: colors.textOnTeal,
  },
  group: {
    gap: space[2],
  },
  groupTitle: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  times: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
  },
  time: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minWidth: 76,
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  timeActive: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  pressed: {
    borderColor: colors.gold,
  },
  timeText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  timeTextActive: {
    color: colors.textOnTeal,
  },
})
