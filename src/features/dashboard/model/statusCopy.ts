import type { DashboardData } from './types'

/** Wording shared with the website (helix-frontend/src/features/dashboard/model/statusCopy.ts). */
export type ChipTone = 'neutral' | 'pending' | 'success' | 'urgent' | 'gold'

export interface StatusCopy {
  tone: ChipTone
  chip: string
  headline: string
  text: string
}

type BloodTestOrder = NonNullable<DashboardData['diagnostics']['bloodTest']>
type RingOrder = NonNullable<DashboardData['diagnostics']['ring']>

/** What the wording depends on, so any screen with an order's status (Home, Orders, Programmes) can use it. */
export type BloodTestState = Pick<BloodTestOrder, 'status'> & Partial<Pick<BloodTestOrder, 'reportId'>>
export type RingState = Pick<RingOrder, 'status'> & Partial<Pick<RingOrder, 'size' | 'sizingKit'>>

/** Blood test order states (PRD §12.1) in plain words. */
export function bloodTestCopy(order: BloodTestState | null): StatusCopy {
  switch (order?.status) {
    case undefined:
    case 'draft':
      return { tone: 'neutral', chip: 'Not requested', headline: 'Not yet requested', text: 'Your blood test has not been sent to the laboratory yet.' }
    case 'ordered':
      return { tone: 'pending', chip: 'Ordered', headline: 'Sent to the laboratory', text: 'Your kit is being prepared and will be posted to you shortly.' }
    case 'kit_dispatched':
      return { tone: 'pending', chip: 'On its way', headline: 'Kit dispatched', text: 'Your kit is on its way. Awaiting delivery.' }
    case 'kit_delivered':
      return { tone: 'pending', chip: 'Delivered', headline: 'Kit delivered', text: 'Take your sample when it suits you, following the preparation advice.' }
    case 'collection_booked':
      return { tone: 'pending', chip: 'Visit booked', headline: 'Collection booked', text: 'Your collection appointment is confirmed.' }
    case 'sample_collected':
      return { tone: 'pending', chip: 'Sample taken', headline: 'Sample taken', text: 'Your sample is on its way to the laboratory.' }
    case 'lab_received':
      return { tone: 'pending', chip: 'At the laboratory', headline: 'Sample received', text: 'The laboratory has your sample.' }
    case 'analysing':
      return { tone: 'pending', chip: 'Analysing', headline: 'Being analysed', text: 'The laboratory is analysing your sample.' }
    case 'result_received':
      return order.reportId
        ? { tone: 'success', chip: 'Results in', headline: 'Results received', text: 'Your original laboratory report is ready to view.' }
        : { tone: 'success', chip: 'Results in', headline: 'Results released', text: 'The laboratory has released your results. They will appear in Results shortly.' }
    case 'action_required':
      return { tone: 'urgent', chip: 'Action needed', headline: 'Something needs your attention', text: 'Please check your messages from the HELIXA team.' }
    default:
      return { tone: 'pending', chip: 'In progress', headline: 'In progress', text: 'Your blood test is under way.' }
  }
}

/** Ring order states (PRD §12.4). */
export function ringCopy(order: RingState | null): StatusCopy {
  const sizeLine = order?.sizingKit ? 'A sizing kit comes first, then your ring.' : order?.size ? `Size ${order.size}.` : ''
  switch (order?.status) {
    case undefined:
    case 'draft':
      return { tone: 'neutral', chip: 'Not ordered', headline: 'Not yet ordered', text: 'Choose your size to order your ring.' }
    case 'ordered':
    case 'processing':
      return { tone: 'pending', chip: 'Being prepared', headline: 'Order received', text: `The HELIXA team is preparing it for dispatch. ${sizeLine}`.trim() }
    case 'dispatched':
      return { tone: 'pending', chip: 'On its way', headline: 'Ring dispatched', text: 'Your ring is on its way to you.' }
    case 'delivered':
      return { tone: 'success', chip: 'Delivered', headline: 'Ring delivered', text: 'Connect it to your account to start seeing your data.' }
    case 'connected':
      return { tone: 'success', chip: 'Connected', headline: 'Monitoring', text: 'Your ring data is flowing into your HELIXA record.' }
    default:
      return { tone: 'pending', chip: 'In progress', headline: 'In progress', text: sizeLine || 'Your ring order is under way.' }
  }
}

/** Scans are arranged after registration; there is no scan order yet. */
export const SCAN_COPY: StatusCopy = {
  tone: 'neutral',
  chip: 'To be arranged',
  headline: 'Scan appointment',
  text: 'We will be in touch to arrange your scan at a partner clinic convenient for you.',
}

export function reviewCopy(status: DashboardData['review']['status']): StatusCopy {
  switch (status) {
    case 'review_in_progress':
      return { tone: 'pending', chip: 'In progress', headline: 'Review in progress', text: 'Your results have arrived and your HELIXA professionals are reviewing them.' }
    case 'reviewed':
      return { tone: 'success', chip: 'Reviewed', headline: 'Review complete', text: 'Your approved explanation is ready in Results.' }
    default:
      return { tone: 'neutral', chip: 'Not started', headline: 'Awaiting results', text: 'Your HELIXA professionals begin their review once your results arrive.' }
  }
}

export const PROGRAMME_STATUS: Record<string, { tone: ChipTone; label: string }> = {
  awaiting_review: { tone: 'neutral', label: 'Awaiting review' },
  active_plan: { tone: 'success', label: 'Active plan' },
  monitoring: { tone: 'neutral', label: 'Monitoring' },
  referred_externally: { tone: 'pending', label: 'Referred externally' },
}
