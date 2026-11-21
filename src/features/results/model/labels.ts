import type { ChipTone } from '../../dashboard/model/statusCopy'
import type { ReportPhase, ReportSummary, ReviewStatus } from './types'

export const REVIEW_STATUS: Record<ReviewStatus, { tone: ChipTone; label: string }> = {
  uploaded: { tone: 'neutral', label: 'Received' },
  review_in_progress: { tone: 'pending', label: 'Review in progress' },
  reviewed: { tone: 'success', label: 'Reviewed' },
}

export type PhaseFilter = 'all' | ReportPhase

/** G22 filters, as on the website. Onboard results only exist for Voyage guests. */
export function phaseFilters(route: 'voyage' | 'non-voyage' | null): { value: PhaseFilter; label: string }[] {
  return route === 'voyage'
    ? [
        { value: 'all', label: 'All' },
        { value: 'pre_voyage', label: 'Pre-voyage' },
        { value: 'onboard', label: 'Onboard' },
        { value: 'follow_up', label: 'Follow-up' },
      ]
    : [
        { value: 'all', label: 'All' },
        { value: 'pre_voyage', label: 'Diagnostics' },
        { value: 'follow_up', label: 'Follow-up' },
      ]
}

export const REPORT_TYPE_LABEL: Record<ReportSummary['type'], string> = {
  blood: 'Blood test report',
  scan: 'Scan report',
  onboard: 'Onboard report',
  ring_summary: 'Ring summary',
  other: 'Report',
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** "4 November 2026". */
export function formatDate(iso: string | null) {
  if (!iso) return null
  const date = new Date(iso)
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

export const POSITION_LABEL = { below: 'Below range', within: 'Within range', above: 'Above range' } as const
