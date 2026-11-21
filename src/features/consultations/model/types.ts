/** API values for the two programmes (Prisma enum names). */
export type ProgrammeCode = 'CELLULAR_ADVANTAGE' | 'SACRED_VITALITY'

/** URL segment for each programme. */
export type ProgrammeSlug = 'cellular-advantage' | 'sacred-vitality'

/** PRD §12.7 */
export type ConsultationStatus =
  | 'PENDING'
  | 'BOOKED'
  | 'WAITING_ROOM'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'MISSED'
  | 'DECLINED'
  | 'CANCELLED'
  | 'PRACTITIONER_DELAYED'

/** A practitioner as shown on a consultation. `photoUrl` is an API path or a CDN link. */
export interface PractitionerRef {
  id: string
  name: string
  title: string | null
  photoUrl: string | null
}

/**
 * Who the guest would like to see: `auto` (whoever is free, the last practitioner where possible),
 * `another` (anyone except the practitioner of their last completed consultation) or a practitioner's id.
 */
export type PractitionerChoice = 'auto' | 'another' | (string & {})

/** A practitioner's published profile (GET /practitioners). */
export interface PractitionerProfile extends PractitionerRef {
  programme: ProgrammeCode
  bio: string | null
  qualifications: string | null
  specialties: string[]
  languages: string[]
  /** False until the practitioner has weekly hours. */
  bookable: boolean
}

export interface ConsultationSummary {
  id: string
  programme: ProgrammeCode
  programmeTitle: string
  practitionerType: string
  kind: 'INITIAL' | 'FOLLOW_UP'
  status: ConsultationStatus
  /** Set when the status is MISSED: who didn't join. */
  missedBy: 'guest' | 'practitioner' | null
  startsAt: string
  endsAt: string
  durationMinutes: number
  practitioner: PractitionerRef | null
  join: { opensAt: string; closesAt: string; available: boolean }
  change: { deadline: string; canReschedule: boolean; canCancel: boolean; reschedulesLeft: number }
  phoneFallbackRequestedAt: string | null
  cancelledAt: string | null
}

export interface ConsultationDetail extends ConsultationSummary {
  purpose: string | null
  preparation: string[]
  /** Only once a clinician has approved it for the guest (BR-16). */
  outcome: { text: string; approvedAt: string } | null
}

export interface ConsultationRules {
  durationMinutes: number
  changeCutoffHours: number
  maxReschedules: number
  joinOpensMinutesBefore: number
  missedAfterMinutes: number
}

export interface ConsultationTrack {
  programme: ProgrammeCode
  programmeTitle: string
  practitionerType: string
  initialCompleted: boolean
  active: ConsultationSummary | null
  /** The latest completed consultation in this programme, for "see them again or someone new". */
  previous: { consultationId: string; startsAt: string; practitioner: PractitionerRef | null } | null
}

export interface ConsultationsHub {
  rules: ConsultationRules
  tracks: ConsultationTrack[]
  history: ConsultationSummary[]
  routeConfirmationDue: boolean
}

export interface Slot {
  startsAt: string
  endsAt: string
}

export interface SlotDay {
  /** Local date in the requested time zone, YYYY-MM-DD. */
  date: string
  slots: Slot[]
}

export interface AvailableSlots {
  programme: ProgrammeCode
  practitioner: PractitionerChoice
  timezone: string
  durationMinutes: number
  days: SlotDay[]
}

/** Amazon Chime SDK meeting and attendee (the app has no video visit yet; the website joins these). */
export interface ChimeJoinInfo {
  meeting: Record<string, unknown> & { MeetingId: string; MediaRegion: string }
  attendee: { AttendeeId: string; ExternalUserId: string; JoinToken: string }
}

export type VideoCredentials = { provider: 'dev'; roomId: string } | ({ provider: 'chime'; roomId: string } & ChimeJoinInfo)

export interface JoinResponse {
  consultation: ConsultationDetail
  video: VideoCredentials
}

export interface PhoneFallbackResponse {
  consultation: ConsultationDetail
  /** Masked number the practitioner will call, e.g. "+44 ••• 456". */
  phone: string
}

