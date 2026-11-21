import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, fonts, space, text } from '../../../theme/tokens'
import type { Outgoing } from '../hooks/useConversation'
import { messageTime } from '../model/format'
import type { Message } from '../model/types'
import { AttachmentChip } from './AttachmentChip'

type BubbleProps =
  | { kind: 'message'; message: Message; showSender: boolean }
  | { kind: 'outgoing'; item: Outgoing; onRetry: (ref: string) => void; onDiscard: (ref: string) => void }

/** The guest's messages in deep teal on the right, the team's in white on the left (name above the first of a run). */
export function MessageBubble(props: BubbleProps) {
  const fromGuest = props.kind === 'outgoing' || props.message.from === 'guest'
  const body = props.kind === 'message' ? props.message.body : props.item.body
  const attachments = props.kind === 'message' ? props.message.attachments : props.item.attachments
  const failed = props.kind === 'outgoing' && props.item.status === 'failed'

  return (
    <View style={[styles.row, fromGuest ? styles.rowGuest : styles.rowTeam]}>
      {props.kind === 'message' && !fromGuest && props.showSender && props.message.sender ? (
        <Text style={styles.sender} numberOfLines={1}>
          {props.message.sender.name.toUpperCase()}
          {props.message.sender.title ? <Text style={styles.senderTitle}>{` · ${props.message.sender.title}`}</Text> : null}
        </Text>
      ) : null}
      <View style={[styles.bubble, fromGuest ? styles.guest : styles.team, failed && styles.failed]}>
        {body ? <Text style={[styles.body, fromGuest && styles.bodyGuest]}>{body}</Text> : null}
        {attachments.length ? (
          <View style={styles.files}>
            {attachments.map((attachment) => (
              <AttachmentChip key={attachment.id} attachment={attachment} onDark={fromGuest} />
            ))}
          </View>
        ) : null}
      </View>
      {props.kind === 'message' ? (
        <Text style={styles.meta}>
          {messageTime(props.message.sentAt)}
          {fromGuest ? (
            <Text style={props.message.readAt ? styles.read : undefined}>{props.message.readAt ? ' · Read' : ' · Sent'}</Text>
          ) : null}
        </Text>
      ) : props.item.status === 'sending' ? (
        <Text style={styles.meta}>Sending…</Text>
      ) : (
        <View style={styles.failedRow} accessibilityRole="alert">
          <Text style={styles.failedText}>{props.item.error ?? 'Not sent.'}</Text>
          <Pressable accessibilityRole="button" onPress={() => props.onRetry(props.item.clientRef)} hitSlop={8}>
            <Text style={styles.action}>Try again</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => props.onDiscard(props.item.clientRef)} hitSlop={8}>
            <Text style={styles.action}>Delete</Text>
          </Pressable>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    maxWidth: '80%',
    gap: 3,
  },
  rowGuest: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  rowTeam: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  sender: {
    marginLeft: space[2],
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.textSecondary,
  },
  senderTitle: {
    fontFamily: fonts.sans,
    letterSpacing: 0,
    color: colors.goldHover,
  },
  bubble: {
    gap: space[2],
    paddingVertical: space[2],
    paddingHorizontal: space[3],
    borderRadius: 18,
  },
  guest: {
    borderBottomRightRadius: 4,
    backgroundColor: colors.teal,
  },
  team: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
    backgroundColor: colors.surface,
  },
  failed: {
    opacity: 0.75,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: text.md,
    lineHeight: 21,
    color: colors.text,
  },
  bodyGuest: {
    color: colors.textOnTeal,
  },
  files: {
    gap: space[2],
  },
  meta: {
    marginHorizontal: space[2],
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.textMuted,
  },
  read: {
    fontFamily: fonts.sansSemiBold,
    color: colors.teal,
  },
  failedRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    columnGap: space[3],
    marginHorizontal: space[1],
  },
  failedText: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.urgent,
  },
  action: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.urgent,
    textDecorationLine: 'underline',
  },
})
