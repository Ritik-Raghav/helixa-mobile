import type { AuthUser } from '../../auth/model/types'

/** Same shape as the website (helix-frontend/src/features/dashboard/model/types.ts). */
export type ProgrammeType = 'cellular-advantage' | 'sacred-vitality'

export interface DashboardData {
  user: AuthUser
  firstName: string
  diagnostics: {
    bloodTest: {
      id: string
      reference: string
      /** Order status (PRD §12.1), e.g. "ordered", "kit_dispatched". */
      status: string
      panelName: string
      labOrderNumber: string | null
      orderedAt: string | null
      /** Set once the original report has been imported. */
      reportId?: string | null
    } | null
    ring: {
      reference: string
      /** Order status (PRD §12.4), e.g. "ordered", "dispatched". */
      status: string
      size: number | null
      sizingKit: boolean
      orderedAt: string | null
    } | null
  }
  programmes: { type: ProgrammeType; status: string; nextReviewAt: string | null }[]
  review: { status: 'awaiting_results' | 'review_in_progress' | 'reviewed' }
  unreadNotifications: number
}
