import React, { Children, Fragment, type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'

interface FormGroupProps {
  title?: string
  footer?: string
  children: ReactNode
}

/** A titled white card of form rows with hairline dividers: the compact editing style of the app. */
export function FormGroup({ title, footer, children }: FormGroupProps) {
  const rows = Children.toArray(children).filter(Boolean)
  return (
    <View style={styles.group}>
      {title ? (
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      <View style={styles.card}>
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 ? <View style={styles.divider} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  group: {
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
    marginLeft: space[4],
    backgroundColor: colors.border,
  },
  footer: {
    marginHorizontal: space[4],
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 17,
    color: colors.textMuted,
  },
})
