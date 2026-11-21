import { Flower2, Stethoscope, type LucideIcon } from 'lucide-react-native'
import { colors } from '../../../theme/tokens'
import type { ChipTone } from '../../dashboard/model/statusCopy'
import type { PlanStatus, ProgrammeCode, ProgrammeSlug, ProgrammeStatus } from './types'

interface ProgrammeLook {
  code: ProgrammeCode
  slug: ProgrammeSlug
  title: string
  practitionerType: string
  icon: LucideIcon
  /** Programme colour (DESIGN-SYSTEM §3). */
  tint: string
  ink: string
  accent: string
  border: string
  intro: string
}

export const PROGRAMME_LOOK: Record<ProgrammeCode, ProgrammeLook> = {
  CELLULAR_ADVANTAGE: {
    code: 'CELLULAR_ADVANTAGE',
    slug: 'cellular-advantage',
    title: 'Cellular Advantage™',
    practitionerType: 'Medical Doctor',
    icon: Stethoscope,
    tint: colors.sageBg,
    ink: colors.sageInk,
    accent: colors.sage,
    border: colors.sageBorder,
    intro: 'Your medical programme: energy, metabolic health, sleep, performance and healthy ageing, led by a HELIXA doctor.',
  },
  SACRED_VITALITY: {
    code: 'SACRED_VITALITY',
    slug: 'sacred-vitality',
    title: 'Sacred Vitality™',
    practitionerType: 'Ayurvedic Practitioner',
    icon: Flower2,
    tint: colors.roseBg,
    ink: colors.roseInk,
    accent: colors.rose,
    border: colors.roseBorder,
    intro: 'Your Ayurvedic programme: hormonal health, vitality, confidence and wellbeing, guided by a HELIXA Ayurvedic practitioner.',
  },
}

export const lookFromSlug = (slug: ProgrammeSlug) => (slug === 'sacred-vitality' ? PROGRAMME_LOOK.SACRED_VITALITY : PROGRAMME_LOOK.CELLULAR_ADVANTAGE)

export const PROGRAMME_STATUS: Record<ProgrammeStatus, { tone: ChipTone; label: string; text: string }> = {
  awaiting_review: {
    tone: 'neutral',
    label: 'Awaiting review',
    text: 'Your HELIXA professional prepares your programme after reviewing your results and meeting you.',
  },
  active_plan: { tone: 'success', label: 'Active plan', text: 'Your approved plan is in place.' },
  monitoring: { tone: 'neutral', label: 'Monitoring', text: 'No treatment is needed at the moment. We keep monitoring to support your health.' },
  referred_externally: {
    tone: 'pending',
    label: 'Referred externally',
    text: 'Your HELIXA professional has recommended care with another provider. The details are in your plan.',
  },
}

export const PLAN_STATUS: Record<PlanStatus, { tone: ChipTone; label: string; text: string }> = {
  provisional: { tone: 'gold', label: 'Provisional', text: 'Your final plan follows your onboard assessment and Personal Health Blueprint™.' },
  approved: { tone: 'success', label: 'Approved', text: 'Approved by your HELIXA professional.' },
  final: { tone: 'success', label: 'Final', text: 'Your final plan, confirmed with your Personal Health Blueprint™.' },
  superseded: { tone: 'neutral', label: 'Superseded', text: 'A newer version of your plan is available.' },
}

export const ORDER_STATUS: Record<string, string> = {
  prescription_ready: 'Prescription ready',
  payment_due: 'Payment due',
  processing: 'Being prepared',
  preparing: 'Being prepared',
  approved: 'Approved',
  dispatched: 'On its way',
  delivered: 'Delivered',
  review_due: 'Review due',
  on_hold: 'On hold',
  declined: 'Declined',
  cancelled: 'Cancelled',
}

export const CONSULTATION_STATUS: Record<string, string> = {
  booked: 'Booked',
  waiting_room: 'Waiting room',
  in_progress: 'In progress',
  practitioner_delayed: 'Practitioner delayed',
  completed: 'Completed',
  missed: 'Missed',
  declined: 'Declined',
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const pad = (n: number) => String(n).padStart(2, '0')

/** "4 November 2026" */
export const formatDate = (iso: string) => {
  const date = new Date(iso)
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

/** "Wed 19 Nov, 09:30" in the phone's time zone. */
export const formatDayTime = (iso: string) => {
  const date = new Date(iso)
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}, ${pad(date.getHours())}:${pad(date.getMinutes())}`
}
