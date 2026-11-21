import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { listTime } from '../model/format'
import type { AppNotification } from '../model/types'
import { CATEGORY_ICONS, CATEGORY_LABELS } from '../model/visuals'

interface NotificationRowProps {
  item: AppNotification
  first: boolean
  onOpen: (item: AppNotification) => void
  onAcknowledge: (item: AppNotification) => void
  acknowledging: boolean
}

/** Icon disc, caps category, title and time, a gold dot while unread. Items to acknowledge carry an urgent rule. */
export function NotificationRow({ item, first, onOpen, onAcknowledge, acknowledging }: NotificationRowProps) {
  const Icon = CATEGORY_ICONS[item.category]
  const unread = !item.readAt
  const needsAck = item.requiresAck && !item.acknowledgedAt

  return (
    <View style={[styles.wrap, !first && styles.divider, needsAck && styles.ack]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${CATEGORY_LABELS[item.category]}: ${item.title}${unread ? ', unread' : ''}`}
        onPress={() => onOpen(item)}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <View style={styles.icon}>
          <Icon size={15} color={colors.teal} strokeWidth={1.7} />
        </View>
        <View style={styles.body}>
          <View style={styles.meta}>
            <Text style={styles.category}>{CATEGORY_LABELS[item.category]}</Text>
            <Text style={styles.time}>{listTime(item.createdAt)}</Text>
          </View>
          <Text style={[styles.title, unread && styles.titleUnread]}>{item.title}</Text>
        </View>
        {unread ? <View style={styles.dot} accessibilityElementsHidden /> : null}
      </Pressable>
      {needsAck ? (
        <View style={styles.ackPanel}>
          <Text style={styles.ackText}>Please confirm you have read this.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => onAcknowledge(item)}
            disabled={acknowledging}
            hitSlop={6}
            style={({ pressed }) => [styles.ackButton, pressed && styles.pressed]}
          >
            <Text style={styles.ackButtonText}>{acknowledging ? 'Saving…' : "I've read this"}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: space[4],
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  ack: {
    borderLeftWidth: 3,
    borderLeftColor: colors.urgent,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
    paddingVertical: space[3],
  },
  pressed: {
    opacity: 0.7,
  },
  icon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.ivorySoft,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
  },
  category: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  title: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 19,
    color: colors.text,
  },
  titleUnread: {
    fontFamily: fonts.sansSemiBold,
    color: colors.teal,
  },
  time: {
    fontFamily: fonts.sans,
    fontSize: text.xxs,
    color: colors.textMuted,
  },
  dot: {
    width: 8,
    height: 8,
    marginTop: 6,
    borderRadius: 4,
    backgroundColor: colors.gold,
  },
  ackPanel: {
    gap: space[2],
    marginBottom: space[4],
    marginLeft: 44,
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.ivorySoft,
  },
  ackText: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  ackButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: colors.teal,
    borderRadius: radius.pill,
  },
  ackButtonText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm - 1,
    color: colors.teal,
  },
})
