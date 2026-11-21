import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError } from '../../../lib/api/client'
import { clientRef } from '../../../lib/clientRef'
import { getConversation, removeAttachment, sendMessage } from '../api/messagesApi'
import type { Attachment, Conversation, Message } from '../model/types'
import { refreshUnread } from '../state/unread'
import { usePolling } from './usePolling'

const THREAD_POLL_MS = 15_000

export type ConversationState =
  | { status: 'loading' }
  | { status: 'error'; message: string; missing: boolean }
  | { status: 'ready'; data: Conversation }

export interface Outgoing {
  clientRef: string
  body: string
  attachments: Attachment[]
  createdAt: string
  status: 'sending' | 'failed'
  error?: string
}

function sendError(failure: unknown) {
  if (failure instanceof ApiError) {
    if (failure.kind !== 'http') return 'Not sent. Check your connection.'
    if (failure.status === 429 || (failure.status && failure.status < 500 && failure.code !== 'VALIDATION_ERROR')) return failure.message
  }
  return 'Not sent. Please try again.'
}

function loadError(failure: unknown): ConversationState {
  if (failure instanceof ApiError && failure.status === 404) {
    return { status: 'error', message: "This conversation isn't available.", missing: true }
  }
  if (failure instanceof ApiError && failure.kind !== 'http') {
    return { status: 'error', message: "We couldn't reach HELIXA. Please check your connection.", missing: false }
  }
  return { status: 'error', message: "We couldn't load this conversation. Please try again.", missing: false }
}

const withMessage = (conversation: Conversation, message: Message): Conversation => ({
  ...conversation,
  thread: {
    ...conversation.thread,
    closed: false,
    lastMessageAt: message.sentAt,
    lastMessage: { preview: message.body, sentAt: message.sentAt, fromGuest: message.from === 'guest' },
  },
  messages: [...conversation.messages.filter((item) => item.id !== message.id), message],
})

/**
 * One conversation: loads it (which marks the team's replies read), checks for replies every 15 seconds,
 * and sends with a "Sending…" bubble that becomes "Not sent · Try again" on failure. A retry reuses the
 * message's `clientRef`, so it can never arrive twice.
 */
export function useConversation(threadId: string) {
  const [state, setState] = useState<ConversationState>({ status: 'loading' })
  const [outgoing, setOutgoing] = useState<Outgoing[]>([])
  const latest = useRef(state)
  latest.current = state

  const load = useCallback(async () => {
    try {
      const data = await getConversation(threadId)
      setState({ status: 'ready', data })
      refreshUnread()
    } catch (failure) {
      // Keep showing the conversation if only a background check failed.
      if (latest.current.status !== 'ready') setState(loadError(failure))
    }
  }, [threadId])

  useEffect(() => {
    load()
  }, [load])

  usePolling(load, THREAD_POLL_MS)

  const deliver = useCallback(
    async (item: Outgoing) => {
      setOutgoing((list) => [...list.filter((entry) => entry.clientRef !== item.clientRef), { ...item, status: 'sending', error: undefined }])
      try {
        const message = await sendMessage(threadId, {
          body: item.body,
          attachmentIds: item.attachments.map((file) => file.id),
          clientRef: item.clientRef,
        })
        setOutgoing((list) => list.filter((entry) => entry.clientRef !== item.clientRef))
        setState((current) => (current.status === 'ready' ? { status: 'ready', data: withMessage(current.data, message) } : current))
        if (latest.current.status !== 'ready') load()
      } catch (failure) {
        setOutgoing((list) =>
          list.map((entry) => (entry.clientRef === item.clientRef ? { ...entry, status: 'failed', error: sendError(failure) } : entry)),
        )
      }
    },
    [threadId, load],
  )

  const send = useCallback(
    (body: string, attachments: Attachment[]) =>
      deliver({ clientRef: clientRef(), body, attachments, createdAt: new Date().toISOString(), status: 'sending' }),
    [deliver],
  )

  const resend = useCallback(
    (ref: string) => {
      const item = outgoing.find((entry) => entry.clientRef === ref)
      if (item) deliver(item)
    },
    [outgoing, deliver],
  )

  /** Drops a message that wasn't sent, and its files, which would otherwise stay on the server unattached. */
  const discard = useCallback(
    (ref: string) => {
      outgoing
        .find((entry) => entry.clientRef === ref)
        ?.attachments.forEach((file) => removeAttachment(file.id).catch(() => undefined))
      setOutgoing((list) => list.filter((entry) => entry.clientRef !== ref))
    },
    [outgoing],
  )

  // A check may already have brought back a message still shown as sending.
  const pending = useMemo(() => {
    if (state.status !== 'ready') return outgoing
    const stored = new Set(state.data.messages.map((message) => message.clientRef).filter(Boolean))
    return outgoing.filter((item) => !stored.has(item.clientRef))
  }, [state, outgoing])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    load()
  }, [load])

  return { state, outgoing: pending, send, resend, discard, retry }
}
