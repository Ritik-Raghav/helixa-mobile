export type ProgrammeCode = 'CELLULAR_ADVANTAGE' | 'SACRED_VITALITY'
export type ProgrammeSlug = 'cellular-advantage' | 'sacred-vitality'
/** PRD §12.8, lower-cased. */
export type ProgrammeStatus = 'awaiting_review' | 'active_plan' | 'monitoring' | 'referred_externally'
/** PRD §12.9, lower-cased. */
export type PlanStatus = 'provisional' | 'approved' | 'final' | 'superseded'

export interface PractitionerRef {
  name: string
  title: string | null
  /** API path of the published photo, or null. */
  photoUrl: string | null
}

export interface ProgrammeCard {
  type: ProgrammeCode
  slug: ProgrammeSlug
  title: string
  practitionerType: string
  status: ProgrammeStatus
  goals: string[]
  practitioner: PractitionerRef | null
  nextConsultation: { id: string; status: string; startsAt: string; practitionerName: string | null } | null
  nextReviewAt: string | null
  hasApprovedSummary: boolean
}

export interface PlanSummary {
  status: PlanStatus
  version: number
  approvedAt: string
  nextReviewAt: string | null
  openTasks: number
}

export interface PlanTask {
  id: string
  title: string
  description?: string | null
  programme: ProgrammeCode | null
  /** Clinical tasks are completed by the HELIXA team, not the guest. */
  isClinical: boolean
  dueAt: string | null
  completedAt?: string | null
}

export interface ProgrammesHub {
  programmes: ProgrammeCard[]
  plan: PlanSummary | null
  diagnostics: Record<'bloodTest' | 'scan' | 'ring', { id: string; status: string } | null>
  review: 'awaiting_results' | 'review_in_progress' | 'reviewed'
  tasks: PlanTask[]
}

/** Clinician-approved content (BR-04): only ever what has been approved for the guest. */
export interface ApprovedSummary {
  summary: string | null
  findings: { title: string; detail: string | null; source: { label: string; reportId: string | null } | null }[]
  recommendations: { title: string; detail: string | null }[]
  monitoring: { what: string; frequency: string | null }[]
  assessment: { constitution: string | null; context: string | null } | null
  therapies: { name: string; detail: string | null }[]
  nutrition: string[]
  lifestyle: string[]
}

export interface ProgrammeDetail extends ProgrammeCard {
  approved: ApprovedSummary | null
  plan: (PlanSummary & { section: string | null }) | null
  consultations: { id: string; kind: string; status: string; startsAt: string; practitionerName: string | null; notesShared: boolean }[]
  prescriptions: { id: string; medicines: string[]; prescriber: string; issuedAt: string; status: string }[]
  formulations: { id: string; name: string; practitioner: string; approvedAt: string; status: string }[]
}

export interface Plan {
  status: PlanStatus
  version: number
  approvedAt: string
  approvedBy: { name: string; title: string | null } | null
  nextReviewAt: string | null
  goals: string[]
  cellularAdvantage: string | null
  sacredVitality: string | null
  monitoring: { what: string; frequency: string | null }[]
  referrals: { to: string; reason: string | null }[]
  tasks: (PlanTask & { description: string | null; completedAt: string | null })[]
}
