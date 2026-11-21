import { useCallback, useEffect, useRef, useState } from 'react'
import { errorCodes, isErrorWithCode, pick, types } from '@react-native-documents/picker'
import { ApiError, type UploadFile } from '../../../lib/api/client'
import { clientRef } from '../../../lib/clientRef'
import { removeAttachment, uploadAttachment } from '../api/messagesApi'
import { fileProblem, MAX_ATTACHMENTS } from '../model/files'
import type { Attachment } from '../model/types'

export interface UploadItem {
  localId: string
  file: UploadFile
  sizeBytes: number | null
  status: 'uploading' | 'done' | 'error'
  progress: number
  attachment?: Attachment
  error?: string
  /** False when trying again can't help (wrong type, too large). */
  retryable: boolean
}

function uploadError(failure: unknown): { error: string; retryable: boolean } {
  if (failure instanceof ApiError) {
    if (failure.kind !== 'http') return { error: "Couldn't upload. Check your connection.", retryable: true }
    if (failure.status === 413 || failure.status === 415 || failure.status === 409) return { error: failure.message, retryable: false }
    if (failure.status && failure.status < 500) return { error: failure.message, retryable: true }
  }
  return { error: "Couldn't upload. Please try again.", retryable: true }
}

/**
 * Files attached to the message being written. Each uploads as soon as it is picked, with progress. Files
 * removed, or left behind when the guest leaves without sending, are deleted from the server.
 */
export function useAttachments() {
  const [items, setItems] = useState<UploadItem[]>([])
  const itemsRef = useRef<UploadItem[]>([])
  itemsRef.current = items

  const update = useCallback((localId: string, change: Partial<UploadItem>) => {
    setItems((list) => list.map((item) => (item.localId === localId ? { ...item, ...change } : item)))
  }, [])

  const start = useCallback(
    (item: UploadItem) => {
      update(item.localId, { status: 'uploading', progress: 0, error: undefined })
      uploadAttachment(item.file, (progress) => update(item.localId, { progress }))
        .then((attachment) => {
          // Removed while it was uploading: don't leave the file on the server.
          if (!itemsRef.current.some((entry) => entry.localId === item.localId)) {
            removeAttachment(attachment.id).catch(() => undefined)
            return
          }
          update(item.localId, { status: 'done', progress: 1, attachment })
        })
        .catch((failure: unknown) => update(item.localId, { status: 'error', ...uploadError(failure) }))
    },
    [update],
  )

  /** Opens the phone's file picker. Returns a message to show when some files couldn't be added. */
  const choose = useCallback(async (): Promise<string | null> => {
    const room = MAX_ATTACHMENTS - itemsRef.current.length
    if (room <= 0) return `You can attach up to ${MAX_ATTACHMENTS} files to one message.`
    let files
    try {
      files = await pick({ type: [types.pdf, types.images], allowMultiSelection: true, mode: 'import' })
    } catch (failure) {
      if (isErrorWithCode(failure) && failure.code === errorCodes.OPERATION_CANCELED) return null
      return "Your files couldn't be opened. Please try again."
    }
    const picked = files.slice(0, room)
    const added = picked.map((file, index): UploadItem => {
      const name = file.name ?? `attachment-${index + 1}`
      const type = file.type ?? 'application/octet-stream'
      const problem = fileProblem({ name, type, size: file.size })
      return {
        localId: clientRef(),
        file: { uri: file.uri, name, type },
        sizeBytes: file.size,
        status: problem ? 'error' : 'uploading',
        progress: 0,
        error: problem ?? undefined,
        retryable: !problem,
      }
    })
    itemsRef.current = [...itemsRef.current, ...added]
    setItems(itemsRef.current)
    added.filter((item) => item.status === 'uploading').forEach(start)
    return files.length > picked.length ? `You can attach up to ${MAX_ATTACHMENTS} files to one message.` : null
  }, [start])

  const retry = useCallback(
    (localId: string) => {
      const item = itemsRef.current.find((entry) => entry.localId === localId)
      if (item?.retryable) start(item)
    },
    [start],
  )

  const remove = useCallback((localId: string) => {
    const item = itemsRef.current.find((entry) => entry.localId === localId)
    if (item?.attachment) removeAttachment(item.attachment.id).catch(() => undefined)
    itemsRef.current = itemsRef.current.filter((entry) => entry.localId !== localId)
    setItems(itemsRef.current)
  }, [])

  /** After sending: the files now belong to the message, so they only leave the composer. */
  const clear = useCallback(() => {
    itemsRef.current = []
    setItems([])
  }, [])

  // Leaving without sending: uploaded files would otherwise stay on the server unattached.
  useEffect(
    () => () => {
      itemsRef.current.forEach((item) => {
        if (item.attachment) removeAttachment(item.attachment.id).catch(() => undefined)
      })
    },
    [],
  )

  const attachments = items.flatMap((item) => (item.attachment ? [item.attachment] : []))
  const uploading = items.some((item) => item.status === 'uploading')
  const failed = items.some((item) => item.status === 'error')

  return { items, attachments, uploading, failed, choose, retry, remove, clear }
}
