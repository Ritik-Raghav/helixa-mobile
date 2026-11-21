import type { TimeSlot } from './types'

/** The phlebotomist needs a few days' notice; the window keeps planning realistic (same as the website). */
export const EARLIEST_VISIT_DAYS = 3
export const LONGEST_WINDOW_DAYS = 14
export const LATEST_VISIT_DAYS = EARLIEST_VISIT_DAYS + 60

const DAY_MS = 24 * 60 * 60 * 1000

/** YYYY-MM-DD, `days` from today (local date). */
export function isoDateFromToday(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "Mon 17 Nov" from YYYY-MM-DD. */
export function formatVisitDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  const date = new Date(year, month - 1, day)
  return `${WEEKDAYS[date.getDay()]} ${day} ${MONTHS[month - 1]}`
}

export interface VisitValues {
  preferredFrom: string
  preferredTo: string
  preferredTimeSlot: TimeSlot | null
}

export type VisitErrors = Partial<Record<keyof VisitValues, string>>

export function validateVisit(values: VisitValues): VisitErrors {
  const errors: VisitErrors = {}
  const earliest = isoDateFromToday(EARLIEST_VISIT_DAYS)
  if (!values.preferredFrom) errors.preferredFrom = 'Please choose the first date that suits you.'
  else if (values.preferredFrom < earliest) errors.preferredFrom = `The earliest visit is ${EARLIEST_VISIT_DAYS} days from today.`
  if (!values.preferredTo) errors.preferredTo = 'Please choose the last date that suits you.'
  else if (values.preferredFrom) {
    const span = Date.parse(values.preferredTo) - Date.parse(values.preferredFrom)
    if (span < 0) errors.preferredTo = 'Please choose a date on or after the first.'
    else if (span > LONGEST_WINDOW_DAYS * DAY_MS) errors.preferredTo = `Please keep the window to ${LONGEST_WINDOW_DAYS} days or fewer.`
  }
  if (!values.preferredTimeSlot) errors.preferredTimeSlot = 'Please choose a time of day.'
  return errors
}
