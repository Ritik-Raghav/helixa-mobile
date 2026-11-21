import React, { useMemo, useState } from 'react'
import { FlatList, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowLeft, RotateCcw } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { Composer } from '../components/Composer'
import { MessageBubble } from '../components/MessageBubble'
import { SecureNotice } from '../components/SecureNotice'
import { ThreadAvatar } from '../components/ThreadAvatar'
import { useAttachments } from '../hooks/useAttachments'
import { useConversation, type Outgoing } from '../hooks/useConversation'
import { useKeyboardHeight } from '../hooks/useKeyboardHeight'
import { dayLabel, sameDay } from '../model/format'
import type { Message } from '../model/types'

type Item =
  | { key: string; kind: 'day'; label: string }
  | { key: string; kind: 'message'; message: Message; showSender: boolean }
  | { key: string; kind: 'outgoing'; item: Outgoing }

/** Day separators, and the team member's name above the first of each run of their messages. */
function timeline(messages: Message[], outgoing: Outgoing[]): Item[] {
  const items: Item[] = []
  let previous: Message | null = null
  let lastDay: string | null = null
  const addDay = (iso: string) => {
    if (lastDay && sameDay(lastDay, iso)) return
    lastDay = iso
    items.push({ key: `day-${iso}`, kind: 'day', label: dayLabel(iso) })
  }
  for (const message of messages) {
    const newDay = !lastDay || !sameDay(lastDay, message.sentAt)
    addDay(message.sentAt)
    const showSender =
      message.from === 'staff' && (newDay || previous?.from !== 'staff' || previous.sender?.name !== message.sender?.name)
    items.push({ key: message.id, kind: 'message', message, showSender })
    previous = message
  }
  for (const item of outgoing) {
    addDay(item.createdAt)
    items.push({ key: `out-${item.clientRef}`, kind: 'outgoing', item })
  }
  return items
}

/** G46: one conversation, newest at the bottom, with the composer pinned above the keyboard. */
export function ConversationScreen({ navigation, route }: RootScreenProps<'Conversation'>) {
  const { threadId } = route.params
  const insets = useSafeAreaInsets()
  const keyboard = useKeyboardHeight()
  const conversation = useConversation(threadId)
  const files = useAttachments()
  const [notice, setNotice] = useState<string | null>(null)
  const { state } = conversation

  const items = useMemo(
    () => (state.status === 'ready' ? timeline(state.data.messages, conversation.outgoing) : []),
    [state, conversation.outgoing],
  )
  // The list is inverted so it opens at the newest message and stays there as messages arrive.
  const inverted = useMemo(() => [...items].reverse(), [items])

  const back = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Messages'))
  const thread = state.status === 'ready' ? state.data.thread : null
  const name = thread ? (thread.staff?.name ?? thread.title) : 'Conversation'
  const about = thread ? [thread.staff ? thread.title : null, thread.subject].filter(Boolean).join(' · ') : ''

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to messages" onPress={back} hitSlop={10} style={styles.back}>
          <ArrowLeft size={20} color={colors.teal} />
        </Pressable>
        {thread ? <ThreadAvatar topic={thread.topic} staff={thread.staff} size={34} /> : null}
        <View style={styles.headerText}>
          <Text style={styles.name} numberOfLines={1} accessibilityRole="header">
            {name}
          </Text>
          {about ? (
            <Text style={styles.about} numberOfLines={1}>
              {about}
            </Text>
          ) : null}
        </View>
      </View>

      {state.status === 'loading' ? (
        <View style={styles.padded}>
          <SkeletonCard label="Loading the conversation" />
        </View>
      ) : null}

      {state.status === 'error' ? (
        <View style={[styles.padded, styles.stack]}>
          <Alert tone="error">{state.message}</Alert>
          {state.missing ? (
            <Button variant="secondary" onPress={back} style={styles.self}>
              Back to messages
            </Button>
          ) : (
            <Button variant="secondary" onPress={conversation.retry} iconEnd={<RotateCcw size={15} color={colors.teal} />} style={styles.self}>
              Try again
            </Button>
          )}
        </View>
      ) : null}

      {state.status === 'ready' ? (
        <>
          <FlatList
            data={inverted}
            inverted
            keyExtractor={(item) => item.key}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.list}
            ListFooterComponent={
              <View style={styles.intro}>
                <SecureNotice />
              </View>
            }
            renderItem={({ item }) =>
              item.kind === 'day' ? (
                <View style={styles.day} accessibilityRole="header">
                  <Text style={styles.dayText}>{item.label}</Text>
                </View>
              ) : item.kind === 'message' ? (
                <MessageBubble kind="message" message={item.message} showSender={item.showSender} />
              ) : (
                <MessageBubble kind="outgoing" item={item.item} onRetry={conversation.resend} onDiscard={conversation.discard} />
              )
            }
          />
          <View style={[styles.composer, { paddingBottom: (keyboard > 0 ? keyboard : insets.bottom) + space[2] }]}>
            {state.data.thread.closed ? (
              <Text style={styles.closed}>This conversation was closed. Writing again reopens it.</Text>
            ) : null}
            <Composer files={files} onSend={conversation.send} notice={notice} onNotice={setNotice} />
          </View>
        </>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2] + 2,
    height: 56,
    paddingHorizontal: space[2],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.ivory,
  },
  back: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md + 1,
    color: colors.text,
  },
  about: {
    fontFamily: fonts.sans,
    fontSize: text.xxs,
    color: colors.textMuted,
  },
  padded: {
    padding: space[4],
  },
  stack: {
    gap: space[3],
  },
  self: {
    alignSelf: 'flex-start',
  },
  list: {
    gap: space[2],
    paddingHorizontal: space[4],
    paddingVertical: space[3],
  },
  intro: {
    paddingHorizontal: space[2],
    paddingBottom: space[3],
  },
  day: {
    alignItems: 'center',
    marginVertical: space[2],
  },
  dayText: {
    overflow: 'hidden',
    paddingVertical: 3,
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
    backgroundColor: colors.ivoryDeep,
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: colors.textSecondary,
  },
  composer: {
    gap: space[2],
    paddingTop: space[2],
    paddingHorizontal: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.ivory,
  },
  closed: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
})
