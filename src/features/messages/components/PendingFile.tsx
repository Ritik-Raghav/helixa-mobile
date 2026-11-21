import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { CircleAlert, FileText, RotateCcw, X } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import type { UploadItem } from '../hooks/useAttachments'
import { fileSize } from '../model/format'

/** A file waiting to be sent: name, size, a teal-to-gold progress line while it uploads, or why it failed. */
export function PendingFile({ item, onRemove, onRetry }: { item: UploadItem; onRemove: () => void; onRetry: () => void }) {
  const failed = item.status === 'error'
  return (
    <View style={[styles.chip, failed && styles.failed]}>
      {failed ? <CircleAlert size={15} color={colors.urgent} strokeWidth={1.8} /> : <FileText size={15} color={colors.teal} strokeWidth={1.7} />}
      <View style={styles.texts}>
        <Text style={styles.name} numberOfLines={1}>
          {item.file.name}
        </Text>
        <Text style={[styles.meta, failed && styles.metaFailed]} numberOfLines={2}>
          {failed ? item.error : item.status === 'uploading' ? 'Uploading…' : item.sizeBytes !== null ? fileSize(item.sizeBytes) : 'Ready'}
        </Text>
      </View>
      {failed && item.retryable ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Upload ${item.file.name} again`} onPress={onRetry} hitSlop={8}>
          <RotateCcw size={15} color={colors.teal} />
        </Pressable>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${item.file.name}`} onPress={onRemove} hitSlop={8}>
        <X size={16} color={colors.textMuted} />
      </Pressable>
      {item.status === 'uploading' ? (
        <View style={styles.track}>
          <View style={[styles.progress, { width: `${Math.max(6, Math.round(item.progress * 100))}%` }]} />
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    overflow: 'hidden',
    paddingVertical: space[2],
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  failed: {
    borderColor: colors.urgentBg,
    backgroundColor: '#FDF6F4',
  },
  texts: {
    flex: 1,
  },
  name: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: text.xxs,
    color: colors.textMuted,
  },
  metaFailed: {
    color: colors.urgent,
  },
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 2,
    backgroundColor: colors.borderSoft,
  },
  progress: {
    height: 2,
    backgroundColor: colors.gold,
  },
})
