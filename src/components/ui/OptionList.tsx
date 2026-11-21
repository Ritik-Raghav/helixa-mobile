import React from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { Check } from 'lucide-react-native'
import { colors, fonts, space, text } from '../../theme/tokens'

export interface Option {
  value: string
  label: string
  detail?: string
}

interface OptionListProps {
  options: readonly Option[]
  selected: string | null
  onSelect: (value: string) => void
}

const ROW_HEIGHT = 56

export function OptionList({ options, selected, onSelect }: OptionListProps) {
  const selectedIndex = options.findIndex((option) => option.value === selected)

  return (
    <FlatList
      data={options}
      keyExtractor={(option) => option.value}
      initialScrollIndex={selectedIndex > 3 ? selectedIndex - 2 : undefined}
      getItemLayout={(_, index) => ({ length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index })}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => {
        const active = item.value === selected
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(item.value)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={styles.texts}>
              <Text style={[styles.label, active && styles.activeLabel]}>{item.label}</Text>
              {item.detail ? <Text style={styles.detail}>{item.detail}</Text> : null}
            </View>
            {active && <Check size={18} color={colors.teal} strokeWidth={2} />}
          </Pressable>
        )
      }}
    />
  )
}

const styles = StyleSheet.create({
  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space[6],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: {
    backgroundColor: colors.tealTint,
  },
  texts: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space[3],
  },
  label: {
    fontFamily: fonts.sans,
    fontSize: text.md,
    color: colors.text,
  },
  activeLabel: {
    fontFamily: fonts.sansSemiBold,
    color: colors.teal,
  },
  detail: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    color: colors.textMuted,
  },
})
