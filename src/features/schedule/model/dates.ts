/** Calendar maths in the phone's own time zone: guests see times where they are (PRD G37). */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const pad = (n: number) => String(n).padStart(2, '0')

export const AGENDA_DAYS = 28

export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
export const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

/** Weeks start on Monday (UK). */
export const startOfWeek = (date: Date) => addDays(startOfDay(date), -((date.getDay() + 6) % 7))

/** "09:30" (24-hour, like the website). */
export const formatTime = (iso: string) => {
  const date = new Date(iso)
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export const weekdayShort = (date: Date) => WEEKDAYS[date.getDay()].slice(0, 3)

/** "Today", "Tomorrow" or "Wednesday 19 November". */
export function dayHeading(date: Date, today = startOfDay(new Date())) {
  if (sameDay(date, today)) return 'Today'
  if (sameDay(date, addDays(today, 1))) return 'Tomorrow'
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`
}

/** "Wednesday 19 November, 09:30" */
export const longWhen = (iso: string) => {
  const date = new Date(iso)
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}, ${formatTime(iso)}`
}

/** "17 Nov – 14 Dec 2026" for the agenda's four weeks; "November 2026" for a week. */
export function rangeLabel(start: Date, endExclusive: Date) {
  const last = addDays(endExclusive, -1)
  const short = (date: Date) => `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}`
  return `${short(start)} – ${short(last)} ${last.getFullYear()}`
}

export const monthLabel = (date: Date) => `${MONTHS[date.getMonth()]} ${date.getFullYear()}`
