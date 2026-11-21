import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Check, PackageSearch } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'

export type SizeChoice = number | 'kit'

interface SizeSelectorProps {
  sizes: readonly number[]
  value: SizeChoice | null
  onChange: (value: SizeChoice) => void
  invalid?: boolean
}

/** Ring sizes as a grid, with "I don't know my size" (sizing kit) set apart below. */
export function SizeSelector({ sizes, value, onChange, invalid = false }: SizeSelectorProps) {
  const kit = value === 'kit'

  return (
    <View style={styles.wrapper} accessibilityRole="radiogroup">
      <View style={styles.grid}>
        {sizes.map((size) => {
          const active = value === size
          return (
            <View key={size} style={styles.cell}>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Size ${size}`}
                onPress={() => onChange(size)}
                style={({ pressed }) => [styles.size, invalid && !active && styles.invalid, active && styles.active, pressed && styles.pressed]}
              >
                <Text style={[styles.sizeText, active && styles.activeText]}>{size}</Text>
              </Pressable>
            </View>
          )
        })}
      </View>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ selected: kit }}
        accessibilityLabel="I don't know my size: send me a sizing kit first"
        onPress={() => onChange('kit')}
        style={({ pressed }) => [styles.kit, invalid && !kit && styles.invalid, kit && styles.kitActive, pressed && styles.pressed]}
      >
        <View style={[styles.kitIcon, kit && styles.kitIconActive]}>
          {kit ? <Check size={15} strokeWidth={2.4} color={colors.teal} /> : <PackageSearch size={16} strokeWidth={1.6} color={colors.gold} />}
        </View>
        <View style={styles.kitText}>
          <Text style={[styles.kitTitle, kit && styles.activeText]}>I don't know my size</Text>
          <Text style={[styles.kitBody, kit && styles.kitBodyActive]}>We send a sizing kit first, then your ring.</Text>
        </View>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    gap: space[3],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -space[1],
  },
  cell: {
    width: '25%',
    padding: space[1],
  },
  size: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.ivorySoft,
  },
  invalid: {
    borderColor: 'rgba(165, 70, 60, 0.4)',
  },
  active: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  sizeText: {
    fontFamily: fonts.serif,
    fontSize: 24,
    color: colors.teal,
  },
  activeText: {
    color: colors.textOnTeal,
  },
  kit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.goldLight,
    borderRadius: radius.lg,
  },
  kitActive: {
    borderStyle: 'solid',
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  kitIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: colors.goldTint,
  },
  kitIconActive: {
    backgroundColor: colors.ivory,
  },
  kitText: {
    flex: 1,
    gap: 2,
  },
  kitTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  kitBody: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  kitBodyActive: {
    color: 'rgba(250, 247, 242, 0.8)',
  },
})
