import React, { type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import type { LucideIcon } from 'lucide-react-native'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'

interface ContentCardProps {
  title: string
  icon: LucideIcon
  tone?: 'surface' | 'ivory'
  children: ReactNode
}

/** A block of approved programme content: serif title with a gold icon, then its content (website ContentCard). */
export function ContentCard({ title, icon: Icon, tone = 'surface', children }: ContentCardProps) {
  return (
    <View style={[styles.card, tone === 'ivory' ? styles.ivory : shadow.card]}>
      <View style={styles.head}>
        <Icon size={18} color={colors.gold} strokeWidth={1.6} />
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      </View>
      {children}
    </View>
  )
}

export const contentStyles = StyleSheet.create({
  text: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  itemTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    lineHeight: 21,
    color: colors.text,
  },
  item: {
    gap: 2,
  },
  list: {
    gap: space[3],
  },
  bulletRow: {
    flexDirection: 'row',
    gap: space[3],
  },
  bullet: {
    width: 6,
    height: 6,
    marginTop: 8,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  fine: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textMuted,
  },
  factRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: space[4],
  },
  factLabel: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  factValue: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    color: colors.textSecondary,
  },
})

const styles = StyleSheet.create({
  card: {
    gap: space[4],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  ivory: {
    backgroundColor: colors.ivorySoft,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  title: {
    flex: 1,
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.teal,
  },
})
