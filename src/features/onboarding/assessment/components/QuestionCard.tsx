import React, { useEffect, useRef, useState, type ReactNode } from 'react'
import { Animated, LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native'
import { ChevronDown, CircleAlert } from 'lucide-react-native'
import { colors, fonts, radius, shadow, space, text } from '../../../../theme/tokens'

interface QuestionCardProps {
  label: string
  hint?: string
  why?: string
  required: boolean
  /** Shown once the guest has tried to continue without answering. */
  error?: string
  children: ReactNode
}

/** One question per card (PRD G06-B): label, Required/Optional tag, hint and "Why we ask this". */
export function QuestionCard({ label, hint, why, required, error, children }: QuestionCardProps) {
  const [whyOpen, setWhyOpen] = useState(false)
  const rotation = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(rotation, { toValue: whyOpen ? 1 : 0, duration: 320, useNativeDriver: true }).start()
  }, [whyOpen, rotation])

  const toggleWhy = () => {
    LayoutAnimation.configureNext(LayoutAnimation.create(260, 'easeInEaseOut', 'opacity'))
    setWhyOpen((open) => !open)
  }

  return (
    <View style={[styles.card, shadow.card, error ? styles.invalid : null]}>
      <View style={styles.header}>
        <Text style={styles.label} accessibilityRole="header">
          {label}
        </Text>
        <Text style={[styles.tag, required ? styles.tagRequired : styles.tagOptional]}>
          {required ? 'Required' : 'Optional'}
        </Text>
      </View>

      {hint ? <Text style={styles.hint}>{hint}</Text> : null}

      <View style={styles.control}>{children}</View>

      {error ? (
        <View style={styles.error} accessibilityLiveRegion="polite">
          <CircleAlert size={14} color={colors.urgent} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {why ? (
        <View style={styles.why}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: whyOpen }}
            onPress={toggleWhy}
            hitSlop={8}
            style={styles.whyToggle}
          >
            <Text style={styles.whyLabel}>Why we ask this</Text>
            <Animated.View
              style={{ transform: [{ rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}
            >
              <ChevronDown size={14} color={colors.gold} />
            </Animated.View>
          </Pressable>
          {whyOpen && <Text style={styles.whyText}>{why}</Text>}
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space[3],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  invalid: {
    borderColor: 'rgba(165, 70, 60, 0.45)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
  },
  label: {
    flex: 1,
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.teal,
  },
  tag: {
    marginTop: 3,
    paddingVertical: 3,
    paddingHorizontal: space[2],
    borderRadius: radius.pill,
    overflow: 'hidden',
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  tagRequired: {
    color: colors.teal,
    backgroundColor: colors.neutralBg,
  },
  tagOptional: {
    color: colors.textMuted,
    backgroundColor: colors.ivoryDeep,
  },
  hint: {
    marginTop: -space[1],
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  control: {
    marginTop: space[1],
  },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.urgent,
  },
  why: {
    gap: space[2],
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  whyToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
  },
  whyLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    letterSpacing: 0.3,
    color: colors.gold,
  },
  whyText: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
})
