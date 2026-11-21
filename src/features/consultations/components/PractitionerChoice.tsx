import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Sparkles, UserRoundPlus } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { PractitionerAvatar } from '../../programmes/components/PractitionerAvatar'
import type { ChoiceOption } from '../model/practitionerChoice'
import type { PractitionerChoice as Choice } from '../model/types'

interface PractitionerChoiceProps {
  options: ChoiceOption[]
  value: Choice
  onChange: (value: Choice) => void
  /** e.g. "doctor": used in the "first available" and "someone new" descriptions. */
  practitionerNoun: string
  disabled?: boolean
}

function optionText(option: ChoiceOption, noun: string) {
  if (option.kind === 'auto') return { name: 'First available', meta: `Whichever ${noun} is free at your time` }
  if (option.kind === 'another') return { name: 'Someone new', meta: `Any other ${noun} who is free` }
  return { name: option.practitioner.name, meta: option.practitioner.title ?? '' }
}

/** Radio cards for who the guest would like to see: a practitioner, the first available, or someone new. */
export function PractitionerChoice({ options, value, onChange, practitionerNoun, disabled }: PractitionerChoiceProps) {
  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {options.map((option) => {
        const selected = option.value === value
        const { name, meta } = optionText(option, practitionerNoun)
        const Icon = option.kind === 'another' ? UserRoundPlus : Sparkles
        const tag = option.kind === 'person' ? option.tag : undefined
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected, disabled }}
            accessibilityLabel={[tag, name, meta].filter(Boolean).join(', ')}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [styles.option, selected && styles.selected, pressed && !selected && styles.pressed]}
          >
            {option.kind === 'person' ? (
              <PractitionerAvatar photoUrl={option.practitioner.photoUrl} size={48} />
            ) : (
              <View style={[styles.icon, selected && styles.iconSelected]}>
                <Icon size={19} color={selected ? colors.textOnTeal : colors.teal} strokeWidth={1.5} />
              </View>
            )}
            <View style={styles.texts}>
              {tag ? <Text style={styles.tag}>{tag}</Text> : null}
              <Text style={styles.name}>{name}</Text>
              {meta ? <Text style={styles.meta}>{meta}</Text> : null}
            </View>
            <View style={[styles.radio, selected && styles.radioSelected]}>{selected ? <View style={styles.dot} /> : null}</View>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  list: {
    gap: space[3],
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 72,
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  selected: {
    borderWidth: 2,
    borderColor: colors.teal,
    paddingVertical: space[3] - 1,
    paddingHorizontal: space[4] - 1,
    backgroundColor: colors.tealTint,
  },
  pressed: {
    borderColor: colors.goldLight,
  },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(184, 155, 110, 0.45)',
    backgroundColor: colors.ivorySoft,
  },
  iconSelected: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  tag: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs - 1,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  name: {
    fontFamily: fonts.serif,
    fontSize: 20,
    lineHeight: 25,
    color: colors.teal,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  radio: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  radioSelected: {
    borderColor: colors.teal,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.teal,
  },
})
