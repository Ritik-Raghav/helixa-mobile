import React from 'react'
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'

interface PhaseTabsProps<T extends string> {
  options: readonly { value: T; label: string; count: number }[]
  value: T
  onChange: (value: T) => void
}

/** Filter pills with counts; the chosen one turns teal (the website's FilterTabs). */
export function PhaseTabs<T extends string>({ options, value, onChange }: PhaseTabsProps<T>) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} accessibilityRole="tablist">
      {options.map((option) => {
        const active = option.value === value
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [styles.tab, active && styles.active, pressed && !active && styles.pressed]}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{option.label}</Text>
            <Text style={[styles.count, active && styles.countActive]}>{option.count}</Text>
          </Pressable>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  row: {
    gap: space[2],
    paddingVertical: space[1],
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: 40,
    paddingHorizontal: space[4],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  active: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  pressed: {
    borderColor: colors.gold,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  labelActive: {
    color: colors.textOnTeal,
  },
  count: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xxs,
    color: colors.textMuted,
  },
  countActive: {
    color: colors.goldLight,
  },
})
