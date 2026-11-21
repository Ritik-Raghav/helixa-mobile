export interface DateParts {
  day: number | null
  month: number | null
  year: number | null
}

export type DatePart = keyof DateParts

export const DATE_PARTS: readonly DatePart[] = ['day', 'month', 'year']

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

export const daysIn = (month: number | null, year: number | null) => (month ? new Date(year ?? 2000, month, 0).getDate() : 31)

/** Sets one part, clearing the day when it no longer exists in the new month (e.g. 31 → February). */
export function withPart(value: DateParts, part: DatePart, next: number): DateParts {
  const updated = { ...value, [part]: next }
  if (updated.day && updated.day > daysIn(updated.month, updated.year)) updated.day = null
  return updated
}

export const isComplete = ({ day, month, year }: DateParts) => Boolean(day && month && year)
