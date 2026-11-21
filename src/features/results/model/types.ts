export type ReviewStatus = 'uploaded' | 'review_in_progress' | 'reviewed'
export type ReportPhase = 'pre_voyage' | 'onboard' | 'follow_up'

export interface ReportSummary {
  id: string
  title: string
  type: 'blood' | 'scan' | 'onboard' | 'ring_summary' | 'other'
  phase: ReportPhase
  /** Who issued the report, e.g. the laboratory. */
  source: string | null
  reference: string | null
  reportDate: string | null
  collectionDate: string | null
  receivedAt: string
  reviewStatus: ReviewStatus
}

export interface ResultsList {
  reports: (ReportSummary & { valueCount: number })[]
  /** At least one report is still waiting for HELIXA clinical review (G24 banner). */
  awaitingReview: boolean
  lab: { reachable: boolean }
}

export interface StructuredValue {
  id: string
  name: string
  code: string | null
  value: string | null
  unit: string | null
  /** The laboratory's reference range, e.g. "35–52" or "< 3". */
  reference: string | null
  /** Where the value sits against the laboratory's own range. */
  position: 'below' | 'within' | 'above' | null
  verification: 'unverified' | 'verified' | 'corrected'
}

export interface ReportDetail {
  report: ReportSummary
  document: { fileName: string; mimeType: string; sizeBytes: number } | null
  valueGroups: { id: string; label: string; values: StructuredValue[] }[]
  unverifiedCount: number
}
