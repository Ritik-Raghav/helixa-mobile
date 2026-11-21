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

/** A compact radio list of who the guest would like to see: a practitioner, the first available, or someone new. */
export function PractitionerChoice({ options, value, onChange, practitionerNoun, disabled }: PractitionerChoiceProps) {
  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {options.map((option, index) => {
        const selected = option.value === value
        const { name, meta } = optionText(option, practitionerNoun)
        const Icon = option.kind === 'another' ? UserRoundPlus : Sparkles
        const tag = option.kind === 'person' ? option.tag : undefined
        return (
          <View key={option.value}>
            {index > 0 ? <View style={styles.divider} /> : null}
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled }}
              accessibilityLabel={[tag, name, meta].filter(Boolean).join(', ')}
              disabled={disabled}
              onPress={() => onChange(option.value)}
              style={({ pressed }) => [styles.option, selected && styles.selected, pressed && !selected && styles.pressed]}
            >
              {option.kind === 'person' ? (
                <PractitionerAvatar photoUrl={option.practitioner.photoUrl} size={44} />
              ) : (
                <View style={[styles.icon, selected && styles.iconSelected]}>
                  <Icon size={18} color={selected ? colors.textOnTeal : colors.teal} strokeWidth={1.6} />
                </View>
              )}
              <View style={styles.texts}>
                {tag ? <Text style={styles.tag}>{tag}</Text> : null}
                <Text style={[styles.name, selected && styles.nameSelected]} numberOfLines={1}>
                  {name}
                </Text>
                {meta ? (
                  <Text style={styles.meta} numberOfLines={1}>
                    {meta}
                  </Text>
                ) : null}
              </View>
              <View style={[styles.radio, selected && styles.radioSelected]}>{selected ? <View style={styles.dot} /> : null}</View>
            </Pressable>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  list: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: space[3] + 44 + space[3],
    backgroundColor: colors.border,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 64,
    paddingVertical: space[2] + 2,
    paddingHorizontal: space[3],
  },
  selected: {
    backgroundColor: colors.tealTint,
  },
  pressed: {
    backgroundColor: colors.ivorySoft,
  },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.goldLight,
    backgroundColor: colors.ivorySoft,
  },
  iconSelected: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  texts: {
    flex: 1,
    gap: 1,
  },
  tag: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs - 1,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  name: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
  nameSelected: {
    color: colors.teal,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  radio: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 20,
    height: 20,
    borderRadius: 10,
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
