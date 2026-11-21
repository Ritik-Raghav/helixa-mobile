import React, { useEffect, useRef, useState } from 'react'
import { Animated, LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native'
import { ChevronDown, CircleCheck, Minus } from 'lucide-react-native'
import { colors, fonts, radius, shadow, space, text } from '../../../../theme/tokens'
import type { GuestRoute } from '../../../auth/model/types'
import { COMPARISON_ROWS, ROUTE_OPTIONS, type ComparisonValue } from '../model/routeContent'

function Value({ value }: { value: ComparisonValue }) {
  if (value.kind === 'absent') {
    return (
      <View style={styles.value} accessibilityLabel="Not included">
        <Minus size={14} color={colors.textMuted} />
        <Text style={styles.absent}>Not included</Text>
      </View>
    )
  }
  if (value.kind === 'note') return <Text style={styles.note}>{value.label}</Text>
  return (
    <View style={styles.value}>
      <CircleCheck size={14} strokeWidth={2} color={colors.success} />
      <Text style={styles.included}>{value.label ?? 'Included'}</Text>
    </View>
  )
}

/** Collapsed "Compare routes" card. Each feature lists both routes, and the chosen one is tinted. */
export function RouteComparison({ selected }: { selected: GuestRoute | null }) {
  const [open, setOpen] = useState(false)
  const rotation = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(rotation, { toValue: open ? 1 : 0, duration: 400, useNativeDriver: true }).start()
  }, [open, rotation])

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.create(320, 'easeInEaseOut', 'opacity'))
    setOpen((current) => !current)
  }

  return (
    <View style={[styles.card, shadow.card]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={toggle}
        style={styles.toggle}
      >
        <View style={styles.toggleText}>
          <Text style={styles.title}>Compare routes</Text>
          <Text style={styles.subtitle}>See what each route includes, side by side.</Text>
        </View>
        <Animated.View
          style={{ transform: [{ rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}
        >
          <ChevronDown size={20} color={colors.gold} />
        </Animated.View>
      </Pressable>

      {open && (
        <View style={styles.rows}>
          {COMPARISON_ROWS.map(({ feature, Icon, values }) => (
            <View key={feature} style={styles.row}>
              <View style={styles.feature}>
                <Icon size={16} strokeWidth={1.6} color={colors.gold} />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
              <View style={styles.cells}>
                {ROUTE_OPTIONS.map((option) => (
                  <View key={option.value} style={[styles.cell, selected === option.value && styles.highlight]}>
                    <Text style={styles.cellLabel}>{option.shortTitle}</Text>
                    <Value value={values[option.value]} />
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    padding: space[5],
  },
  toggleText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.teal,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  rows: {
    paddingHorizontal: space[5],
    paddingBottom: space[3],
  },
  row: {
    gap: space[3],
    paddingVertical: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  featureText: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  cells: {
    flexDirection: 'row',
    gap: space[2],
  },
  cell: {
    flex: 1,
    gap: 4,
    paddingVertical: space[2],
    paddingHorizontal: space[3],
    borderRadius: radius.sm,
    backgroundColor: colors.ivorySoft,
  },
  highlight: {
    backgroundColor: colors.neutralBg,
  },
  cellLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  value: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  included: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.success,
  },
  absent: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  note: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
})
