import React, { useEffect, useRef } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'
import { Card } from '../../../../components/ui/Card'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'
import type { ConsentDefinition } from '../model/types'
import { ConsentItem } from './ConsentItem'

interface ConsentChecklistProps {
  consents: ConsentDefinition[]
  accepted: ReadonlySet<string>
  onToggle: (key: string, checked: boolean) => void
  requiredDone: number
  requiredTotal: number
}

/** The main card: required consents with a running count, then the optional ones. */
export function ConsentChecklist({ consents, accepted, onToggle, requiredDone, requiredTotal }: ConsentChecklistProps) {
  const required = consents.filter((consent) => consent.required)
  const optional = consents.filter((consent) => !consent.required)
  const done = requiredDone === requiredTotal
  const pulse = useRef(new Animated.Value(1)).current

  useEffect(() => {
    pulse.setValue(0.6)
    Animated.spring(pulse, { toValue: 1, friction: 5, tension: 160, useNativeDriver: true }).start()
  }, [requiredDone, pulse])

  const renderItem = (consent: ConsentDefinition, index: number) => (
    <FadeIn key={consent.key} delay={80 + index * 50}>
      <ConsentItem
        consent={consent}
        checked={accepted.has(consent.key)}
        onChange={(checked) => onToggle(consent.key, checked)}
      />
    </FadeIn>
  )

  return (
    <Card accent style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Required consents
        </Text>
        <Text style={styles.text}>We need each of these to provide your care.</Text>
        <View
          style={[styles.counter, done && styles.counterDone]}
          accessibilityLiveRegion="polite"
          accessibilityLabel={`${requiredDone} of ${requiredTotal} required consents confirmed`}
        >
          <Animated.Text style={[styles.counterNumber, done && styles.counterTextDone, { transform: [{ scale: pulse }] }]}>
            {requiredDone}
          </Animated.Text>
          <Text style={[styles.counterText, done && styles.counterTextDone]}>{` of ${requiredTotal} confirmed`}</Text>
        </View>
      </View>

      <View style={styles.group}>{required.map(renderItem)}</View>

      {optional.length > 0 && (
        <>
          <View style={styles.divider}>
            <View style={styles.rule} />
            <Text style={styles.dividerLabel}>Optional</Text>
            <View style={styles.rule} />
          </View>
          <View style={styles.group}>{optional.map((consent, index) => renderItem(consent, required.length + index))}</View>
        </>
      )}
    </Card>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space[5],
    paddingHorizontal: space[4],
  },
  header: {
    gap: space[2],
    paddingHorizontal: space[1],
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 33,
    color: colors.teal,
  },
  text: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: space[1],
    paddingVertical: space[1],
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: radius.pill,
    backgroundColor: colors.goldTint,
  },
  counterDone: {
    borderColor: 'rgba(78, 125, 94, 0.35)',
    backgroundColor: colors.successBg,
  },
  counterNumber: {
    fontFamily: fonts.sansBold,
    fontSize: text.xs,
    color: colors.goldHover,
  },
  counterText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.goldHover,
  },
  counterTextDone: {
    color: colors.success,
  },
  group: {
    gap: space[3],
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  rule: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  dividerLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
})
