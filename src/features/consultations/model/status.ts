import { colors } from '../../../theme/tokens'
import type { ChipTone } from '../../dashboard/model/statusCopy'
import type { ConsultationStatus, ConsultationSummary, ProgrammeCode } from './types'

export const PROGRAMMES: Record<
  ProgrammeCode,
  { title: string; practitionerType: string; practitionerNoun: string; focus: string; accent: string; tint: string; ink: string }
> = {
  CELLULAR_ADVANTAGE: {
    title: 'Cellular Advantage™',
    practitionerType: 'Medical Doctor',
    practitionerNoun: 'doctor',
    focus: 'Your results, risks and medical plan with a HELIXA doctor.',
    accent: colors.sage,
    tint: colors.sageBg,
    ink: colors.sageInk,
  },
  SACRED_VITALITY: {
    title: 'Sacred Vitality™',
    practitionerType: 'Ayurvedic Practitioner',
    practitionerNoun: 'Ayurvedic practitioner',
    focus: 'Your constitution, routines and nutrition with a HELIXA Ayurvedic practitioner.',
    accent: colors.rose,
    tint: colors.roseBg,
    ink: colors.roseInk,
  },
}

const CHIPS: Record<ConsultationStatus, { tone: ChipTone; label: string }> = {
  PENDING: { tone: 'pending', label: 'To be booked' },
  BOOKED: { tone: 'success', label: 'Booked' },
  WAITING_ROOM: { tone: 'gold', label: 'Waiting room' },
  IN_PROGRESS: { tone: 'gold', label: 'In progress' },
  PRACTITIONER_DELAYED: { tone: 'pending', label: 'Practitioner delayed' },
  COMPLETED: { tone: 'neutral', label: 'Completed' },
  MISSED: { tone: 'pending', label: 'Missed' },
  DECLINED: { tone: 'neutral', label: 'Declined' },
  CANCELLED: { tone: 'neutral', label: 'Cancelled' },
}

const ACTIVE: ConsultationStatus[] = ['BOOKED', 'WAITING_ROOM', 'IN_PROGRESS', 'PRACTITIONER_DELAYED']

export const isActive = (consultation: Pick<ConsultationSummary, 'status'>) => ACTIVE.includes(consultation.status)

/** Whether the consultation is open now (checked against the ticking clock, not the load time). */
export const isJoinOpen = (consultation: Pick<ConsultationSummary, 'status' | 'join'>, now: number) =>
  isActive(consultation) && now >= new Date(consultation.join.opensAt).getTime() && now <= new Date(consultation.join.closesAt).getTime()

export function statusChip(consultation: Pick<ConsultationSummary, 'status' | 'join'>, now: number) {
  if (consultation.status === 'BOOKED' && isJoinOpen(consultation, now)) return { tone: 'gold' as ChipTone, label: 'Open now' }
  return CHIPS[consultation.status]
}

/** One plain sentence about where a consultation stands (the website's wording, with the app's join note). */
export function statusText(consultation: ConsultationSummary, now: number): string {
  switch (consultation.status) {
    case 'BOOKED':
      return isJoinOpen(consultation, now) ? 'Your consultation is open.' : 'It opens 10 minutes before the start.'
    case 'WAITING_ROOM':
      return 'You are in the waiting room. Your practitioner will admit you shortly.'
    case 'IN_PROGRESS':
      return 'Your consultation is under way.'
    case 'PRACTITIONER_DELAYED':
      return 'Your practitioner is running a little late. Please stay in the waiting room.'
    case 'COMPLETED':
      return 'Your notes are shared here once your practitioner has approved them.'
    case 'MISSED':
      return consultation.missedBy === 'practitioner'
        ? "We're sorry: your practitioner wasn't able to join. Please choose a new time; the Concierge Desk will also be in touch."
        : 'This consultation was missed. You can book a new time whenever suits you.'
    case 'CANCELLED':
      return 'This consultation was cancelled.'
    case 'DECLINED':
      return 'This consultation was declined.'
    default:
      return 'Choose a time that suits you.'
  }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const LONG_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const pad = (n: number) => String(n).padStart(2, '0')

/** The phone's IANA time zone: guests see times where they are, wherever they travel. */
export const phoneTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/London'

/** "14:00" */
export const formatTime = (iso: string) => {
  const date = new Date(iso)
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}
/** "Thu 20 Nov" */
export const formatDay = (iso: string) => {
  const date = new Date(iso)
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`
}
/** "Thursday 20 November" */
export const formatLongDay = (iso: string) => {
  const date = new Date(iso)
  return `${LONG_WEEKDAYS[date.getDay()]} ${date.getDate()} ${LONG_MONTHS[date.getMonth()]}`
}
/** "Thu 20 Nov, 14:00" */
export const formatWhen = (iso: string) => `${formatDay(iso)}, ${formatTime(iso)}`

/** Parts of a local YYYY-MM-DD date for the day strip (read at midday UTC so the day never shifts). */
export function dayParts(localDate: string) {
  const date = new Date(`${localDate}T12:00:00Z`)
  return { weekday: WEEKDAYS[date.getUTCDay()], day: String(date.getUTCDate()), month: MONTHS[date.getUTCMonth()] }
}

export const partOfDay = (iso: string): 'Morning' | 'Afternoon' | 'Evening' => {
  const hour = new Date(iso).getHours()
  return hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Evening'
}

/** "in 2 days", "in 3 h 20 min", "in 4 min 05 s"; null once it has passed. */
export function countdown(iso: string, now: number) {
  const ms = new Date(iso).getTime() - now
  if (ms <= 0) return null
  const minutes = Math.floor(ms / 60_000)
  const days = Math.floor(minutes / 1440)
  if (days >= 2) return `in ${days} days`
  const hours = Math.floor(minutes / 60)
  if (hours >= 1) return `in ${hours} h ${pad(minutes % 60)} min`
  return `in ${minutes} min ${pad(Math.floor(ms / 1000) % 60)} s`
}
