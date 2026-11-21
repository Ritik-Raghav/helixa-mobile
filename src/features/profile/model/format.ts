import { COUNTRIES } from '../../onboarding/account/model/countries'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const pad = (n: number) => String(n).padStart(2, '0')

/** "13 Nov 2026" in the phone's time zone. */
export function formatDate(iso: string) {
  const date = new Date(iso)
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

/** A calendar date ("1970-04-18") as "18 April 1970", never shifted by time zones. */
export function formatCalendarDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  return year && month && day ? `${day} ${LONG_MONTHS[month - 1]} ${year}` : value
}

/** "Today, 14:05", or "13 Nov 2026, 14:05". */
export function formatDateTime(iso: string, now = new Date()) {
  const date = new Date(iso)
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`
  return date.toDateString() === now.toDateString() ? `Today, ${time}` : `${formatDate(iso)}, ${time}`
}

export const countryName = (code: string) => COUNTRIES.find((country) => country.code === code)?.name ?? code

/** "+44 7911 123456": the dialling code set apart, the rest as entered. */
export function formatPhone(e164: string) {
  const country = [...COUNTRIES].sort((a, b) => b.dialCode.length - a.dialCode.length).find((item) => e164.startsWith(item.dialCode))
  return country ? `${country.dialCode} ${e164.slice(country.dialCode.length)}` : e164
}

/** "Europe/London" as "London", the way people name their time zone. */
export const timezoneLabel = (zone: string) => zone.split('/').pop()?.replace(/_/g, ' ') ?? zone

export const phoneTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/London'
