import React, { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Check, ChevronDown, Paperclip, ShieldCheck, X } from 'lucide-react-native'
import { BottomSheet } from '../../../components/ui/BottomSheet'
import { ApiError } from '../../../lib/api/client'
import { clientRef } from '../../../lib/clientRef'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { getInbox, startConversation } from '../api/messagesApi'
import { PendingFile } from '../components/PendingFile'
import { useAttachments } from '../hooks/useAttachments'
import { useKeyboardHeight } from '../hooks/useKeyboardHeight'
import { MAX_ATTACHMENTS, MAX_MESSAGE_LENGTH, MAX_SUBJECT_LENGTH } from '../model/files'
import type { Topic, TopicKey } from '../model/types'
import { REPLY_TIME, TOPIC_ICONS, TOPIC_LOOK } from '../model/visuals'

type Topics = { status: 'loading' } | { status: 'error' } | { status: 'ready'; topics: Topic[] }

function sendError(failure: unknown) {
  if (failure instanceof ApiError) {
    if (failure.kind !== 'http') return 'Not sent. Check your connection and try again.'
    if (failure.status && failure.status < 500) return failure.message
  }
  return 'Not sent. Please try again.'
}

function TopicIcon({ topic, size }: { topic: TopicKey; size: number }) {
  const Icon = TOPIC_ICONS[topic]
  const look = TOPIC_LOOK[topic]
  return (
    <View style={[styles.topicIcon, { width: size, height: size, borderRadius: size / 2, backgroundColor: look.bg, borderColor: look.border }]}>
      <Icon size={size * 0.48} color={look.fg} strokeWidth={1.7} />
    </View>
  )
}

/** Compact recipient list in a sheet: icon, title, one-line description, a tick on the chosen one. */
function RecipientSheet({
  visible,
  topics,
  selected,
  onSelect,
  onClose,
}: {
  visible: boolean
  topics: Topic[]
  selected: TopicKey | null
  onSelect: (key: TopicKey) => void
  onClose: () => void
}) {
  return (
    <BottomSheet visible={visible} title="Send to" onClose={onClose}>
      <View accessibilityRole="radiogroup" style={styles.options}>
        {topics.map((topic, index) => {
          const chosen = topic.key === selected
          return (
            <Pressable
              key={topic.key}
              accessibilityRole="radio"
              accessibilityState={{ checked: chosen }}
              accessibilityLabel={`${topic.title}. ${topic.description}`}
              onPress={() => onSelect(topic.key)}
              style={({ pressed }) => [styles.option, index > 0 && styles.optionDivider, pressed && styles.optionPressed]}
            >
              <TopicIcon topic={topic.key} size={34} />
              <View style={styles.optionText}>
                <Text style={[styles.optionTitle, chosen && styles.optionTitleChosen]}>{topic.title}</Text>
                <Text style={styles.optionDescription} numberOfLines={1}>
                  {topic.description}
                </Text>
              </View>
              {chosen ? <Check size={18} color={colors.teal} strokeWidth={2.2} /> : null}
            </Pressable>
          )
        })}
      </View>
    </BottomSheet>
  )
}

/** G46: compose a new conversation, laid out like a mail composer: To, Subject, the message, files. */
export function NewMessageScreen({ navigation, route }: RootScreenProps<'NewMessage'>) {
  const insets = useSafeAreaInsets()
  const keyboard = useKeyboardHeight()
  const [topics, setTopics] = useState<Topics>({ status: 'loading' })
  const [topic, setTopic] = useState<TopicKey | null>(null)
  const [picking, setPicking] = useState(false)
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const files = useAttachments()
  const bodyRef = useRef<ComponentRef<typeof TextInput>>(null)
  // Kept across retries, so a message sent twice by a flaky connection is stored once.
  const ref = useRef(clientRef())
  const requested = route.params?.topic

  const load = useCallback(async () => {
    setTopics({ status: 'loading' })
    try {
      const inbox = await getInbox()
      setTopics({ status: 'ready', topics: inbox.topics })
      // Preselect the recipient the guest came for, when it is one they can write to.
      if (requested && inbox.topics.some((item) => item.key === requested)) setTopic((current) => current ?? requested)
    } catch {
      setTopics({ status: 'error' })
    }
  }, [requested])

  useEffect(() => {
    load()
  }, [load])

  const close = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Messages'))
  const chosen = topics.status === 'ready' ? topics.topics.find((item) => item.key === topic) : undefined
  const ready = Boolean(topic && body.trim()) && !files.uploading && !files.failed && !sending

  const send = async () => {
    if (sending) return
    setError(null)
    if (!topic) {
      if (topics.status === 'ready') setPicking(true)
      else setError('Please choose who your message is for.')
      return
    }
    if (!body.trim()) {
      setError('Please write a message.')
      bodyRef.current?.focus()
      return
    }
    if (files.uploading) {
      setError('Please wait for your files to finish uploading.')
      return
    }
    if (files.failed) {
      setError("Remove the files that couldn't be uploaded, or try them again.")
      return
    }
    setSending(true)
    try {
      const conversation = await startConversation({
        topic,
        subject: subject.trim() || undefined,
        body: body.trim(),
        attachmentIds: files.attachments.map((file) => file.id),
        clientRef: ref.current,
      })
      files.clear()
      navigation.replace('Conversation', { threadId: conversation.thread.id })
    } catch (failure) {
      setError(sendError(failure))
      setSending(false)
    }
  }

  const attach = async () => setNotice(await files.choose())
  const full = files.items.length >= MAX_ATTACHMENTS

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close without sending" onPress={close} hitSlop={10} style={styles.close}>
          <X size={22} color={colors.text} strokeWidth={1.8} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header">
          New message
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          accessibilityState={{ disabled: !ready, busy: sending }}
          onPress={send}
          hitSlop={6}
          style={[styles.send, !ready && styles.sendIdle]}
        >
          {sending ? <ActivityIndicator size="small" color={colors.textOnTeal} /> : <Text style={styles.sendText}>Send</Text>}
        </Pressable>
      </View>

      {error ? (
        <View style={styles.error} accessibilityRole="alert">
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <ScrollView style={styles.flex} contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={chosen ? `To: ${chosen.title}. Change` : 'Choose who to send to'}
          onPress={() => (topics.status === 'error' ? load() : topics.status === 'ready' && setPicking(true))}
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
        >
          <Text style={styles.rowLabel}>To</Text>
          <View style={styles.rowValue}>
            {topics.status === 'loading' ? (
              <ActivityIndicator size="small" color={colors.textMuted} />
            ) : topics.status === 'error' ? (
              <Text style={styles.retry}>Couldn't load recipients · Tap to retry</Text>
            ) : chosen ? (
              <View style={styles.chip}>
                <TopicIcon topic={chosen.key} size={22} />
                <Text style={styles.chipText} numberOfLines={1}>
                  {chosen.title}
                </Text>
              </View>
            ) : (
              <Text style={styles.placeholder}>Choose a recipient</Text>
            )}
          </View>
          {topics.status === 'ready' ? <ChevronDown size={18} color={colors.textMuted} /> : null}
        </Pressable>

        <View style={styles.row}>
          <Text style={styles.rowLabel}>Subject</Text>
          <TextInput
            value={subject}
            onChangeText={setSubject}
            placeholder="Optional"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Subject, optional"
            maxLength={MAX_SUBJECT_LENGTH}
            returnKeyType="next"
            onSubmitEditing={() => bodyRef.current?.focus()}
            submitBehavior="submit"
            selectionColor={colors.gold}
            cursorColor={colors.teal}
            style={styles.subject}
          />
        </View>

        <TextInput
          ref={bodyRef}
          value={body}
          onChangeText={(value) => {
            setBody(value)
            if (error) setError(null)
          }}
          placeholder="Write your message…"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Message"
          multiline
          maxLength={MAX_MESSAGE_LENGTH}
          textAlignVertical="top"
          selectionColor={colors.gold}
          cursorColor={colors.teal}
          style={styles.body}
        />

        {files.items.length ? (
          <View style={styles.files}>
            {files.items.map((item) => (
              <PendingFile key={item.localId} item={item} onRemove={() => files.remove(item.localId)} onRetry={() => files.retry(item.localId)} />
            ))}
          </View>
        ) : null}
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      </ScrollView>

      <View style={[styles.toolbar, { paddingBottom: (keyboard > 0 ? keyboard : insets.bottom) + space[2] }]}>
        <View style={styles.secure}>
          <ShieldCheck size={13} color={colors.gold} strokeWidth={1.9} />
          <Text style={styles.secureText} numberOfLines={1}>
            {`Not for emergencies · ${REPLY_TIME}`}
          </Text>
        </View>
        <View style={styles.tools}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={full ? `Up to ${MAX_ATTACHMENTS} files` : 'Attach files'}
            accessibilityState={{ disabled: full }}
            onPress={attach}
            disabled={full}
            hitSlop={6}
            style={({ pressed }) => [styles.attach, full && styles.attachOff, pressed && styles.rowPressed]}
          >
            <Paperclip size={16} color={full ? colors.textMuted : colors.teal} strokeWidth={1.9} />
            <Text style={[styles.attachText, full && styles.attachTextOff]}>Attach</Text>
          </Pressable>
          <Text style={styles.toolHint}>
            {files.items.length ? `${files.items.length} of ${MAX_ATTACHMENTS} files` : `PDF, JPG, PNG or HEIC · up to ${MAX_ATTACHMENTS}`}
          </Text>
          {body.length > MAX_MESSAGE_LENGTH * 0.8 ? <Text style={styles.toolHint}>{`${body.length}/${MAX_MESSAGE_LENGTH}`}</Text> : null}
        </View>
      </View>

      {topics.status === 'ready' ? (
        <RecipientSheet
          visible={picking}
          topics={topics.topics}
          selected={topic}
          onClose={() => setPicking(false)}
          onSelect={(key) => {
            setTopic(key)
            setPicking(false)
            setError(null)
          }}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    height: 56,
    paddingHorizontal: space[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  close: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md + 1,
    color: colors.text,
  },
  send: {
    minWidth: 68,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
  },
  sendIdle: {
    backgroundColor: colors.tealDisabled,
  },
  sendText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.textOnTeal,
  },
  error: {
    paddingVertical: space[2],
    paddingHorizontal: space[4],
    backgroundColor: colors.urgentBg,
  },
  errorText: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.urgent,
  },
  form: {
    flexGrow: 1,
    paddingBottom: space[4],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 52,
    paddingHorizontal: space[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowPressed: {
    backgroundColor: colors.ivorySoft,
  },
  rowLabel: {
    width: 64,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    color: colors.textMuted,
  },
  rowValue: {
    flex: 1,
    alignItems: 'flex-start',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    maxWidth: '100%',
    paddingVertical: 4,
    paddingLeft: 4,
    paddingRight: space[3],
    borderRadius: radius.pill,
    backgroundColor: colors.ivory,
  },
  chipText: {
    flexShrink: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  placeholder: {
    fontFamily: fonts.sans,
    fontSize: text.md,
    color: colors.textMuted,
  },
  retry: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.urgent,
  },
  subject: {
    flex: 1,
    paddingVertical: space[3],
    paddingHorizontal: 0,
    fontFamily: fonts.sans,
    fontSize: text.md,
    color: colors.text,
  },
  body: {
    minHeight: 200,
    paddingHorizontal: space[4],
    paddingTop: space[4],
    paddingBottom: space[4],
    fontFamily: fonts.sans,
    fontSize: text.md,
    lineHeight: 23,
    color: colors.text,
  },
  files: {
    gap: space[2],
    paddingHorizontal: space[4],
  },
  notice: {
    marginTop: space[2],
    paddingHorizontal: space[4],
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.urgent,
  },
  toolbar: {
    gap: space[2],
    paddingTop: space[2],
    paddingHorizontal: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.ivorySoft,
  },
  secure: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1] + 2,
  },
  secureText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.xxs,
    color: colors.textSecondary,
  },
  tools: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  attach: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1] + 2,
    height: 34,
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  attachOff: {
    opacity: 0.6,
  },
  attachText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  attachTextOff: {
    color: colors.textMuted,
  },
  toolHint: {
    flexShrink: 1,
    fontFamily: fonts.sans,
    fontSize: text.xxs,
    color: colors.textMuted,
  },
  topicIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  options: {
    paddingHorizontal: space[5],
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 60,
    paddingVertical: space[2],
  },
  optionDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  optionPressed: {
    opacity: 0.7,
  },
  optionText: {
    flex: 1,
    gap: 1,
  },
  optionTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    color: colors.text,
  },
  optionTitleChosen: {
    fontFamily: fonts.sansSemiBold,
    color: colors.teal,
  },
  optionDescription: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
})
