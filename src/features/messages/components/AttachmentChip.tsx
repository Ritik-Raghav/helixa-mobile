import React, { useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { FileText, Image as ImageIcon } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { fileSize } from '../model/format'
import { openAttachment } from '../model/openAttachment'
import type { Attachment } from '../model/types'

/** A sent file. Tapping opens it in the phone's viewer; a failure says so on the chip. */
export function AttachmentChip({ attachment, onDark = false }: { attachment: Attachment; onDark?: boolean }) {
  const [opening, setOpening] = useState(false)
  const [failed, setFailed] = useState(false)
  const Icon = attachment.mimeType.startsWith('image/') ? ImageIcon : FileText
  const ink = onDark ? colors.textOnTeal : colors.teal

  const open = async () => {
    setOpening(true)
    setFailed(false)
    try {
      await openAttachment(attachment.id)
    } catch {
      setFailed(true)
    } finally {
      setOpening(false)
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${attachment.fileName}, ${fileSize(attachment.sizeBytes)}`}
      onPress={open}
      disabled={opening}
      style={({ pressed }) => [styles.chip, onDark ? styles.chipDark : styles.chipLight, pressed && styles.pressed]}
    >
      {opening ? <ActivityIndicator size="small" color={ink} /> : <Icon size={16} color={ink} strokeWidth={1.7} />}
      <View style={styles.texts}>
        <Text style={[styles.name, { color: ink }]} numberOfLines={1}>
          {attachment.fileName}
        </Text>
        <Text style={[styles.meta, onDark && styles.metaDark]}>
          {failed ? "Couldn't open. Tap to try again." : fileSize(attachment.sizeBytes)}
        </Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    maxWidth: 260,
    paddingVertical: space[2],
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderRadius: radius.md,
  },
  chipLight: {
    borderColor: colors.border,
    backgroundColor: colors.ivorySoft,
  },
  chipDark: {
    borderColor: 'rgba(250, 247, 242, 0.25)',
    backgroundColor: 'rgba(250, 247, 242, 0.1)',
  },
  pressed: {
    opacity: 0.75,
  },
  texts: {
    flexShrink: 1,
  },
  name: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: text.xxs,
    color: colors.textMuted,
  },
  metaDark: {
    color: 'rgba(250, 247, 242, 0.7)',
  },
})
