import React, { useState } from 'react'
import { Alert as NativeAlert, LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native'
import { errorCodes, isErrorWithCode, pick, types } from '@react-native-documents/picker'
import { CircleAlert, FileText, RotateCcw, Trash2, Upload, X } from 'lucide-react-native'
import { ApiError, type UploadFile } from '../../../../lib/api/client'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'
import { deleteDocument, uploadDocument } from '../api/assessmentApi'
import { useAssessment } from '../state/AssessmentContext'

const MAX_MB = 20
const ACCEPTED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/heif'])
const ACCEPTED_EXTENSIONS = /\.(pdf|jpe?g|png|heic|heif)$/i

interface PendingUpload {
  key: string
  file: UploadFile
  progress: number
  error?: string
  retryable?: boolean
}

export const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`

function describeUploadError(failure: unknown): { error: string; retryable: boolean } {
  if (failure instanceof ApiError) {
    if (failure.kind !== 'http') return { error: 'Upload interrupted. Check your connection and try again.', retryable: true }
    if (failure.code === 'FILE_TOO_LARGE') return { error: `This file is larger than ${MAX_MB} MB.`, retryable: false }
    if (failure.code === 'UNSUPPORTED_FILE_TYPE') return { error: 'Please upload a PDF, JPG, PNG or HEIC file.', retryable: false }
    if (failure.code === 'TOO_MANY_DOCUMENTS') return { error: failure.message, retryable: false }
  }
  return { error: "We couldn't upload this file. Please try again.", retryable: true }
}

const animate = () => LayoutAnimation.configureNext(LayoutAnimation.create(260, 'easeInEaseOut', 'opacity'))

/** G06-C: add prescriptions or reports from the phone, with progress, error and retry states. */
export function DocumentUploader() {
  const { documents, setDocuments } = useAssessment()
  const [pending, setPending] = useState<readonly PendingUpload[]>([])
  const [removing, setRemoving] = useState<string | null>(null)

  const patch = (key: string, change: Partial<PendingUpload>) =>
    setPending((list) => list.map((item) => (item.key === key ? { ...item, ...change } : item)))

  const send = async (upload: PendingUpload) => {
    patch(upload.key, { progress: 0, error: undefined, retryable: undefined })
    try {
      const document = await uploadDocument(upload.file, (progress) => patch(upload.key, { progress }))
      animate()
      setPending((list) => list.filter((item) => item.key !== upload.key))
      setDocuments((list) => [...list, document])
    } catch (failure) {
      patch(upload.key, describeUploadError(failure))
    }
  }

  const choose = async () => {
    try {
      const files = await pick({ type: [types.pdf, types.images], allowMultiSelection: true, mode: 'import' })
      const uploads = files.map((file, index): PendingUpload => {
        const name = file.name ?? `document-${index + 1}`
        const type = file.type ?? 'application/octet-stream'
        const upload: PendingUpload = { key: `${Date.now()}-${index}`, file: { uri: file.uri, name, type }, progress: 0 }
        if (file.size !== null && file.size > MAX_MB * 1024 * 1024) return { ...upload, error: `This file is larger than ${MAX_MB} MB.`, retryable: false }
        if (!ACCEPTED_TYPES.has(type) && !ACCEPTED_EXTENSIONS.test(name)) return { ...upload, error: 'Please upload a PDF, JPG, PNG or HEIC file.', retryable: false }
        return upload
      })
      animate()
      setPending((list) => [...list, ...uploads])
      for (const upload of uploads) if (!upload.error) await send(upload)
    } catch (failure) {
      if (isErrorWithCode(failure) && failure.code === errorCodes.OPERATION_CANCELED) return
      NativeAlert.alert('Could not open your files', 'Please try again.')
    }
  }

  const dismiss = (key: string) => {
    animate()
    setPending((list) => list.filter((item) => item.key !== key))
  }

  const confirmRemove = (id: string, fileName: string) =>
    NativeAlert.alert('Remove this document?', fileName, [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          setRemoving(id)
          try {
            await deleteDocument(id)
            animate()
            setDocuments((list) => list.filter((doc) => doc.id !== id))
          } catch {
            NativeAlert.alert("We couldn't remove this document", 'Please check your connection and try again.')
          } finally {
            setRemoving(null)
          }
        },
      },
    ])

  return (
    <View style={styles.wrapper}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Opens your files and photos"
        onPress={choose}
        style={({ pressed }) => [styles.drop, pressed && styles.dropPressed]}
      >
        <View style={styles.dropIcon}>
          <Upload size={18} color={colors.teal} strokeWidth={1.8} />
        </View>
        <Text style={styles.dropTitle}>Choose files or photos</Text>
        <Text style={styles.dropMeta}>{`PDF, JPG, PNG or HEIC · up to ${MAX_MB} MB each`}</Text>
      </Pressable>

      {documents.map((doc) => (
        <View key={doc.id} style={styles.file}>
          <FileText size={18} color={colors.teal} strokeWidth={1.6} />
          <View style={styles.fileText}>
            <Text style={styles.fileName} numberOfLines={1}>
              {doc.fileName}
            </Text>
            <Text style={styles.fileMeta}>{`${formatSize(doc.sizeBytes)} · Uploaded`}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${doc.fileName}`}
            disabled={removing === doc.id}
            onPress={() => confirmRemove(doc.id, doc.fileName)}
            hitSlop={10}
          >
            <Trash2 size={17} color={removing === doc.id ? colors.textMuted : colors.textSecondary} />
          </Pressable>
        </View>
      ))}

      {pending.map((upload) => (
        <View key={upload.key} style={[styles.file, upload.error ? styles.fileError : null]}>
          {upload.error ? <CircleAlert size={18} color={colors.urgent} /> : <FileText size={18} color={colors.gold} strokeWidth={1.6} />}
          <View style={styles.fileText}>
            <Text style={styles.fileName} numberOfLines={1}>
              {upload.file.name}
            </Text>
            {upload.error ? (
              <Text style={styles.errorText}>{upload.error}</Text>
            ) : (
              <View style={styles.track} accessibilityLabel={`Uploading, ${Math.round(upload.progress * 100)}%`}>
                <View style={[styles.bar, { width: `${Math.max(4, Math.round(upload.progress * 100))}%` }]} />
              </View>
            )}
          </View>
          {upload.error && upload.retryable ? (
            <Pressable accessibilityRole="button" accessibilityLabel={`Retry ${upload.file.name}`} onPress={() => send(upload)} hitSlop={10}>
              <RotateCcw size={17} color={colors.teal} />
            </Pressable>
          ) : null}
          {upload.error ? (
            <Pressable accessibilityRole="button" accessibilityLabel={`Dismiss ${upload.file.name}`} onPress={() => dismiss(upload.key)} hitSlop={10}>
              <X size={17} color={colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    gap: space[3],
  },
  drop: {
    alignItems: 'center',
    gap: space[1],
    paddingVertical: space[5],
    paddingHorizontal: space[4],
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.goldLight,
    borderRadius: radius.lg,
    backgroundColor: colors.ivorySoft,
  },
  dropPressed: {
    backgroundColor: colors.goldTint,
  },
  dropIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space[1],
    borderRadius: 20,
    backgroundColor: colors.neutralBg,
  },
  dropTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  dropMeta: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  file: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[3],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  fileError: {
    borderColor: 'rgba(165, 70, 60, 0.3)',
    backgroundColor: colors.urgentBg,
  },
  fileText: {
    flex: 1,
    gap: space[1],
  },
  fileName: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  fileMeta: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  errorText: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 17,
    color: colors.urgent,
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    backgroundColor: colors.ivoryDeep,
  },
  bar: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.gold,
  },
})
