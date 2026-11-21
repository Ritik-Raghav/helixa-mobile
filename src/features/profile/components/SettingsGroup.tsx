import React, { Children, Fragment, type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'

interface SettingsGroupProps {
  title?: string
  /** A short note under the group. */
  footer?: string
  /** Rows without an icon tile: dividers start at the text. */
  plain?: boolean
  children: ReactNode
}

/** A titled white group of rows with hairline dividers, like a phone's settings. */
export function SettingsGroup({ title, footer, plain = false, children }: SettingsGroupProps) {
  const rows = Children.toArray(children).filter(Boolean)
  return (
    <View style={styles.wrap}>
      {title ? (
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      <View style={styles.card}>
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 ? <View style={[styles.divider, plain && styles.dividerPlain]} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    gap: space[2],
  },
  title: {
    marginLeft: space[4],
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  card: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 60,
    backgroundColor: colors.border,
  },
  dividerPlain: {
    marginLeft: 16,
  },
  footer: {
    marginHorizontal: space[4],
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 17,
    color: colors.textMuted,
  },
})
