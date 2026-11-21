export type TopicKey = 'CARE_TEAM' | 'MEDICAL_DOCTOR' | 'AYURVEDIC_PRACTITIONER' | 'VOYAGE_SUPPORT' | 'BILLING' | 'GENERAL'

export interface Topic {
  key: TopicKey
  title: string
  description: string
}

export interface StaffPerson {
  name: string
  title: string | null
  /** An API path or CDN URL (see `photoSrc`). */
  photoUrl: string | null
}

export interface ThreadSummary {
  id: string
  topic: TopicKey
  title: string
  subject: string | null
  staff: StaffPerson | null
  lastMessage: { preview: string; sentAt: string; fromGuest: boolean } | null
  lastMessageAt: string
  unread: number
  closed: boolean
  createdAt: string
}

export interface Inbox {
  threads: ThreadSummary[]
  unread: number
  topics: Topic[]
}

export interface Attachment {
  id: string
  fileName: string
  mimeType: string
  sizeBytes: number
}

export interface Message {
  id: string
  from: 'guest' | 'staff'
  sender: StaffPerson | null
  body: string
  sentAt: string
  /** When the other side opened it (read receipt on the guest's own messages). */
  readAt: string | null
  clientRef: string | null
  attachments: Attachment[]
}

export interface Conversation {
  thread: ThreadSummary & { about: Topic }
  messages: Message[]
}

export interface NewMessage {
  body: string
  attachmentIds: string[]
  clientRef: string
}

export type NotificationCategory =
  | 'ACCOUNT'
  | 'APPOINTMENTS'
  | 'ORDERS'
  | 'RESULTS'
  | 'FINDINGS'
  | 'MESSAGES'
  | 'MEDICATION'
  | 'SCHEDULE_CHANGES'
  | 'RING'
  | 'BILLING'
  | 'CONSENT'
  | 'MARKETING'

export interface AppNotification {
  id: string
  category: NotificationCategory
  type: string
  title: string
  deepLink: string
  requiresAck: boolean
  acknowledgedAt: string | null
  readAt: string | null
  createdAt: string
}

export interface NotificationList {
  notifications: AppNotification[]
  unread: number
}

export interface UnreadCounts {
  messages: number
  notifications: number
}
