import type { AuthUser, GuestRoute } from '../../auth/model/types'

export interface SavedAddress {
  line1: string
  line2: string | null
  city: string
  region: string | null
  postcode: string
  countryCode: string
  accessNotes: string | null
  updatedAt: string
}

export type AddressKind = 'home' | 'delivery'

export type RequestStatus = 'requested' | 'pending_approval' | 'approved' | 'declined' | 'completed' | 'cancelled'

export interface AccountRequest {
  id: string
  status: RequestStatus
  requestedAt: string
  completedAt: string | null
}

export interface NotificationChannels {
  email: boolean
  sms: boolean
  push: boolean
}

export interface Profile {
  details: {
    fullName: string
    email: string
    phone: string
    dateOfBirth: string
    countryCode: string
    timezone: string
    memberSince: string
  }
  addresses: Record<AddressKind, SavedAddress | null>
  route: {
    current: GuestRoute | null
    status: string | null
    request: (AccountRequest & { toRoute: GuestRoute; reason: string | null }) | null
  }
  notifications: NotificationChannels
  sharing: { id: string; name: string; role: string; since: string | null }[]
  requests: { export: AccountRequest | null; closure: AccountRequest | null }
}

export interface ContactChange {
  email?: string
  phone?: string
  timezone?: string
  currentPassword?: string
  /** Proof from POST /auth/phone/verify for the new number, when phone verification is on. */
  phoneVerificationToken?: string
  /** Proof from POST /auth/email/verify for the new address, when email verification is on. */
  emailVerificationToken?: string
}

export interface ContactResult {
  profile: Profile
  user: AuthUser
}

export type ConsentStatus = 'given' | 'withdrawn' | 'declined' | 'not_given'

export interface ConsentItem {
  key: string
  title: string
  summary: string | null
  body: string
  required: boolean
  status: ConsentStatus
  version: string | null
  at: string | null
  outdated: boolean
}

export interface ConsentOverview {
  currentVersion: string
  items: ConsentItem[]
  history: { id: string; key: string; title: string; version: string; action: 'given' | 'withdrawn' | 'declined'; at: string }[]
}

export interface SignedInSession {
  id: string
  device: { label: string; kind: 'app' | 'phone' | 'computer' | 'unknown' }
  ipAddress: string | null
  signedInAt: string
  lastActiveAt: string
  current: boolean
}
