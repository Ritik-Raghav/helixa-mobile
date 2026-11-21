const DAY_MS = 86_400_000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const LONG_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const pad = (n: number) => String(n).padStart(2, '0')

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const daysAgo = (iso: string, now: Date) => Math.round((startOfDay(now).getTime() - startOfDay(new Date(iso)).getTime()) / DAY_MS)

/** "14:05" in the phone's time zone. */
export function messageTime(iso: string) {
  const date = new Date(iso)
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** Conversation list: "14:05" today, "Yesterday", "Mon" this week, then "4 Nov" (and the year when it differs). */
export function listTime(iso: string, now = new Date()) {
  const days = daysAgo(iso, now)
  if (days <= 0) return messageTime(iso)
  if (days === 1) return 'Yesterday'
  const date = new Date(iso)
  if (days < 7) return WEEKDAYS[date.getDay()]
  const year = date.getFullYear() !== now.getFullYear() ? ` ${date.getFullYear()}` : ''
  return `${date.getDate()} ${MONTHS[date.getMonth()]}${year}`
}

/** Day separator in a conversation: "Today", "Yesterday" or "Monday 4 November". */
export function dayLabel(iso: string, now = new Date()) {
  const days = daysAgo(iso, now)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  const date = new Date(iso)
  const year = date.getFullYear() !== now.getFullYear() ? ` ${date.getFullYear()}` : ''
  return `${LONG_WEEKDAYS[date.getDay()]} ${date.getDate()} ${LONG_MONTHS[date.getMonth()]}${year}`
}

export const sameDay = (a: string, b: string) => startOfDay(new Date(a)).getTime() === startOfDay(new Date(b)).getTime()

export type NotificationGroup = 'Today' | 'This week' | 'Earlier'

export function notificationGroup(iso: string, now = new Date()): NotificationGroup {
  const days = daysAgo(iso, now)
  if (days <= 0) return 'Today'
  return days < 7 ? 'This week' : 'Earlier'
}

export function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
