import React, { useEffect, useRef } from 'react'
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native'
import { CircleCheck } from 'lucide-react-native'
import { colors, fonts, radius, shadow, space, text } from '../../../../theme/tokens'
import type { RouteOption } from '../model/routeContent'

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1)

interface RouteOptionCardProps {
  option: RouteOption
  selected: boolean
  onSelect: () => void
}

/** One choice in the route radio group: teal border, drawn top bar and a filled icon disc when selected. */
export function RouteOptionCard({ option, selected, onSelect }: RouteOptionCardProps) {
  const { title, eyebrow, tagline, description, Icon, inclusions } = option
  const progress = useRef(new Animated.Value(selected ? 1 : 0)).current

  useEffect(() => {
    Animated.timing(progress, { toValue: selected ? 1 : 0, duration: 420, easing: EASE_OUT, useNativeDriver: true }).start()
  }, [progress, selected])

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${title}. ${tagline}. ${description}`}
      onPress={onSelect}
    >
      {({ pressed }) => (
        <View style={[styles.card, shadow.card, selected && styles.selected, pressed && styles.pressed]}>
          <Animated.View style={[styles.accent, { opacity: progress, transform: [{ scaleX: progress }] }]} />

          <View style={styles.top}>
            <View style={[styles.radio, selected && styles.radioOn]}>
              <Animated.View style={[styles.radioDot, { opacity: progress, transform: [{ scale: progress }] }]} />
            </View>
            <Text style={styles.eyebrow}>{eyebrow}</Text>
          </View>

          <View style={styles.heading}>
            <View style={[styles.icon, selected && styles.iconOn]}>
              <Icon size={20} strokeWidth={1.5} color={selected ? colors.goldLight : colors.teal} />
            </View>
            <View style={styles.titles}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.tagline}>{tagline}</Text>
            </View>
          </View>

          <Text style={styles.description}>{description}</Text>

          <View style={styles.list}>
            {inclusions.map((item) => (
              <View key={item} style={styles.item}>
                <CircleCheck size={16} strokeWidth={1.8} color={colors.gold} style={styles.check} />
                <Text style={styles.itemText}>{item}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.footnote}>Medication charged separately</Text>
        </View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space[4],
    padding: space[6],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  selected: {
    borderColor: colors.teal,
    borderWidth: 1.5,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
  },
  accent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: colors.teal,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  radio: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.goldLight,
  },
  radioOn: {
    borderColor: colors.teal,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.teal,
  },
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
  },
  icon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(184, 155, 110, 0.45)',
    backgroundColor: colors.ivorySoft,
  },
  iconOn: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  titles: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 35,
    color: colors.teal,
  },
  tagline: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.textSecondary,
  },
  description: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  list: {
    gap: space[3],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
  },
  check: {
    marginTop: 2,
  },
  itemText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.text,
  },
  footnote: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
})
