import React, { useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { ArrowUp, Paperclip } from 'lucide-react-native'
import { colors, fonts, space, text } from '../../../theme/tokens'
import type { useAttachments } from '../hooks/useAttachments'
import { MAX_MESSAGE_LENGTH } from '../model/files'
import type { Attachment } from '../model/types'
import { PendingFile } from './PendingFile'

interface ComposerProps {
  files: ReturnType<typeof useAttachments>
  onSend: (body: string, attachments: Attachment[]) => void
  /** Shown above the field, e.g. "You can attach up to 5 files". */
  notice: string | null
  onNotice: (message: string | null) => void
}

/** Round attach button, a field that grows to about eight lines, and a round send button. */
export function Composer({ files, onSend, notice, onNotice }: ComposerProps) {
  const [body, setBody] = useState('')
  const trimmed = body.trim()
  // The server needs words with every message, files or not; finish or remove any file still uploading or failed.
  const canSend = trimmed.length > 0 && !files.uploading && !files.failed

  const send = () => {
    if (!canSend) return
    onSend(trimmed, files.attachments)
    setBody('')
    files.clear()
    onNotice(null)
  }

  const attach = async () => onNotice(await files.choose())

  return (
    <View style={styles.wrap}>
      {files.items.length ? (
        <View style={styles.files}>
          {files.items.map((item) => (
            <PendingFile key={item.localId} item={item} onRemove={() => files.remove(item.localId)} onRetry={() => files.retry(item.localId)} />
          ))}
        </View>
      ) : null}
      {notice ? (
        <Text style={styles.notice} accessibilityRole="alert">
          {notice}
        </Text>
      ) : null}
      <View style={styles.bar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Attach files" onPress={attach} hitSlop={6} style={styles.attach}>
          <Paperclip size={20} color={colors.textSecondary} strokeWidth={1.8} />
        </Pressable>
        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="Write a message"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Message"
          multiline
          maxLength={MAX_MESSAGE_LENGTH}
          style={styles.input}
          textAlignVertical="center"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          accessibilityState={{ disabled: !canSend }}
          onPress={send}
          disabled={!canSend}
          hitSlop={6}
          style={[styles.send, !canSend && styles.sendOff]}
        >
          {files.uploading ? <ActivityIndicator size="small" color={colors.textOnTeal} /> : <ArrowUp size={19} color={colors.textOnTeal} strokeWidth={2.2} />}
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    gap: space[2],
  },
  files: {
    gap: space[2],
  },
  notice: {
    paddingHorizontal: space[1],
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.urgent,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space[2],
  },
  attach: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 160,
    paddingTop: 9,
    paddingBottom: 9,
    paddingHorizontal: space[4],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.surface,
    fontFamily: fonts.sans,
    fontSize: text.md,
    lineHeight: 20,
    color: colors.text,
  },
  send: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: colors.teal,
  },
  sendOff: {
    backgroundColor: colors.tealDisabled,
  },
})
