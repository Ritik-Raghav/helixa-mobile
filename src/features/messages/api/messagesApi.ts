import { api, upload, type UploadFile } from '../../../lib/api/client'
import type { Attachment, Conversation, Inbox, Message, NewMessage, TopicKey } from '../model/types'

const thread = (threadId: string) => `/messages/${encodeURIComponent(threadId)}`

/** GET /api/messages: conversations (newest first), unread count and who the guest can write to. */
export const getInbox = () => api<Inbox>('/messages')

/** GET /api/messages/:threadId: the conversation; also marks the team's replies as read. */
export const getConversation = (threadId: string) => api<Conversation>(thread(threadId))

/** POST /api/messages: starts a conversation with its first message. */
export const startConversation = (body: NewMessage & { topic: TopicKey; subject?: string }) =>
  api<Conversation>('/messages', { method: 'POST', body })

/** POST /api/messages/:threadId/messages. A retry with the same `clientRef` returns the stored message. */
export const sendMessage = (threadId: string, body: NewMessage) =>
  api<{ message: Message }>(`${thread(threadId)}/messages`, { method: 'POST', body }).then((data) => data.message)

/** POST /api/messages/attachments (multipart), with upload progress. */
export const uploadAttachment = (file: UploadFile, onProgress: (fraction: number) => void) =>
  upload<{ attachment: Attachment }>('/messages/attachments', file, onProgress).then((data) => data.attachment)

/** DELETE /api/messages/attachments/:id: only before it is sent. */
export const removeAttachment = (id: string) =>
  api<null>(`/messages/attachments/${encodeURIComponent(id)}`, { method: 'DELETE' })

/** POST /api/messages/attachments/:id/link: a 5-minute link the phone's viewer can open without the session token. */
export const getAttachmentLink = (id: string) =>
  api<{ path: string; expiresAt: string }>(`/messages/attachments/${encodeURIComponent(id)}/link`, { method: 'POST', body: {} })
