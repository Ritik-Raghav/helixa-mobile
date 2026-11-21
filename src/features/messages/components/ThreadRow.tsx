import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, fonts, space, text } from '../../../theme/tokens'
import { listTime } from '../model/format'
import type { ThreadSummary } from '../model/types'
import { ThreadAvatar } from './ThreadAvatar'

/** One conversation: who, topic and subject, a two-line preview, time and unread count. */
export function ThreadRow({ thread, onOpen, first }: { thread: ThreadSummary; onOpen: (id: string) => void; first: boolean }) {
  const unread = thread.unread > 0
  const name = thread.staff?.name ?? thread.title
  const about = [thread.staff ? thread.title : null, thread.subject].filter(Boolean).join(' · ')
  const preview = thread.lastMessage ? `${thread.lastMessage.fromGuest ? 'You: ' : ''}${thread.lastMessage.preview}` : 'No messages yet'

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}${about ? `, ${about}` : ''}. ${unread ? `${thread.unread} unread. ` : ''}${preview}`}
      onPress={() => onOpen(thread.id)}
      style={({ pressed }) => [styles.row, !first && styles.divider, pressed && styles.pressed]}
    >
      <ThreadAvatar topic={thread.topic} staff={thread.staff} size={40} />
      <View style={styles.body}>
        <View style={styles.top}>
          <Text style={[styles.name, unread && styles.strong]} numberOfLines={1}>
            {name}
          </Text>
          <Text style={[styles.time, unread && styles.timeUnread]}>{listTime(thread.lastMessageAt)}</Text>
        </View>
        {about ? (
          <Text style={styles.about} numberOfLines={1}>
            {about}
          </Text>
        ) : null}
        <View style={styles.bottom}>
          <Text style={[styles.preview, unread && styles.previewUnread]} numberOfLines={2}>
            {preview}
          </Text>
          {unread ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{thread.unread > 99 ? '99+' : thread.unread}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
    paddingVertical: space[3],
    paddingHorizontal: space[4],
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    marginLeft: 0,
  },
  pressed: {
    backgroundColor: colors.tealTint,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space[2],
  },
  name: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
  strong: {
    fontFamily: fonts.sansBold,
    color: colors.teal,
  },
  time: {
    fontFamily: fonts.sans,
    fontSize: text.xxs,
    color: colors.textMuted,
  },
  timeUnread: {
    fontFamily: fonts.sansSemiBold,
    color: colors.teal,
  },
  about: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xxs,
    color: colors.goldHover,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[2],
    marginTop: 2,
  },
  preview: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm - 1,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  previewUnread: {
    color: colors.text,
  },
  badge: {
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderRadius: 9,
    backgroundColor: colors.teal,
  },
  badgeText: {
    fontFamily: fonts.sansBold,
    fontSize: 10,
    color: colors.textOnTeal,
  },
})
