import React, { useRef, type ComponentRef } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { colors, fonts, radius, space, text } from '../../theme/tokens'

interface ChoiceGridProps {
  values: readonly number[]
  selected: number | null
  onSelect: (value: number) => void
  columns: number
  /** Accessible name for each choice, e.g. "Day" or "Year". */
  label: string
}

const ROW_HEIGHT = 52

/** A grid of round or pill buttons in a sheet, scrolled to the current choice. */
export function ChoiceGrid({ values, selected, onSelect, columns, label }: ChoiceGridProps) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const selectedRow = selected === null ? -1 : Math.floor(values.indexOf(selected) / columns)
  const wide = columns < 7

  return (
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={styles.grid}
      onLayout={() => {
        if (selectedRow > 2) scrollRef.current?.scrollTo({ y: (selectedRow - 2) * ROW_HEIGHT, animated: false })
      }}
    >
      {values.map((value) => {
        const active = value === selected
        return (
          <View key={value} style={[styles.cell, { width: `${100 / columns}%` }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${label} ${value}`}
              accessibilityState={{ selected: active }}
              onPress={() => onSelect(value)}
              style={({ pressed }) => [styles.choice, wide && styles.wide, pressed && styles.pressed, active && styles.active]}
            >
              <Text style={[styles.text, active && styles.activeText]}>{value}</Text>
            </Pressable>
          </View>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: space[4],
    paddingVertical: space[2],
  },
  cell: {
    height: ROW_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choice: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  wide: {
    width: '86%',
  },
  pressed: {
    backgroundColor: colors.tealTint,
  },
  active: {
    backgroundColor: colors.teal,
  },
  text: {
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    color: colors.text,
  },
  activeText: {
    color: colors.textOnTeal,
  },
})
