import React, { type ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { ChevronRight, type LucideIcon } from 'lucide-react-native'
import { colors, fonts, space, text } from '../../../theme/tokens'

interface SettingsRowProps {
  icon?: LucideIcon
  label: string
  /** Shown on the right, or under the label when `stacked`. */
  value?: string | null
  /** A second line under the label. */
  detail?: string | null
  onPress?: () => void
  /** Replaces the chevron, e.g. a switch or a status chip; `null` shows nothing. */
  right?: ReactNode
  destructive?: boolean
  accessibilityLabel?: string
}

/** One settings row: icon tile, label (and detail), value on the right, chevron when it opens something. */
export function SettingsRow({ icon: Icon, label, value, detail, onPress, right, destructive = false, accessibilityLabel }: SettingsRowProps) {
  const body = (
    <>
      {Icon ? (
        <View style={[styles.icon, destructive && styles.iconDestructive]}>
          <Icon size={17} color={destructive ? colors.urgent : colors.teal} strokeWidth={1.8} />
        </View>
      ) : null}
      <View style={styles.texts}>
        <Text style={[styles.label, destructive && styles.labelDestructive]} numberOfLines={1}>
          {label}
        </Text>
        {detail ? (
          <Text style={styles.detail} numberOfLines={2}>
            {detail}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text style={styles.value} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {right !== undefined ? right : onPress ? <ChevronRight size={17} color={colors.textMuted} strokeWidth={1.8} /> : null}
    </>
  )

  if (!onPress) {
    return (
      <View style={styles.row} accessible accessibilityLabel={accessibilityLabel ?? [label, value, detail].filter(Boolean).join(', ')}>
        {body}
      </View>
    )
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? [label, value].filter(Boolean).join(', ')}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {body}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 52,
    paddingVertical: space[2] + 2,
    paddingHorizontal: space[4],
  },
  pressed: {
    backgroundColor: colors.ivorySoft,
  },
  icon: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    backgroundColor: colors.neutralBg,
  },
  iconDestructive: {
    backgroundColor: colors.urgentBg,
  },
  texts: {
    flex: 1,
    gap: 1,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    color: colors.text,
  },
  labelDestructive: {
    color: colors.urgent,
  },
  detail: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 16,
    color: colors.textMuted,
  },
  value: {
    maxWidth: '50%',
    fontFamily: fonts.sans,
    fontSize: text.sm,
    color: colors.textMuted,
  },
})
