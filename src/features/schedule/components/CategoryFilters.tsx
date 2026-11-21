import React from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Check } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { GROUP_LABELS, groupTone } from '../model/categories'
import type { ScheduleGroup } from '../model/types'

interface CategoryFiltersProps {
  groups: ScheduleGroup[]
  hidden: Set<ScheduleGroup>
  onToggle: (group: ScheduleGroup) => void
}

/** Pill toggles with a ticked colour dot (the website's CategoryFilters). */
export function CategoryFilters({ groups, hidden, onToggle }: CategoryFiltersProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {groups.map((group) => {
        const on = !hidden.has(group)
        const tone = groupTone(group)
        return (
          <Pressable
            key={group}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            onPress={() => onToggle(group)}
            style={({ pressed }) => [styles.pill, !on && styles.off, pressed && styles.pressed]}
          >
            <View style={[styles.dot, { borderColor: tone.rule }, on && { backgroundColor: tone.rule }]}>
              {on ? <Check size={9} color={colors.surface} strokeWidth={3} /> : null}
            </View>
            <Text style={[styles.label, !on && styles.labelOff]}>{GROUP_LABELS[group]}</Text>
          </Pressable>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  row: {
    gap: space[2],
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: 36,
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  off: {
    backgroundColor: 'transparent',
  },
  pressed: {
    borderColor: colors.gold,
  },
  dot: {
    width: 15,
    height: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: 8,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.text,
  },
  labelOff: {
    color: colors.textMuted,
  },
})
