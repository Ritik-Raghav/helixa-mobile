import { Bell, Mail, MessageSquare, type LucideIcon } from 'lucide-react-native'
import { ApiError } from '../../../../lib/api/client'
import type { NotificationChannel } from './types'

export const NOTIFICATION_CHANNELS: ReadonlyArray<{
  channel: NotificationChannel
  title: string
  description: string
  Icon: LucideIcon
}> = [
  { channel: 'email', title: 'Email', description: 'Results ready, appointment updates and messages from your care team.', Icon: Mail },
  { channel: 'sms', title: 'SMS', description: 'Appointment reminders and delivery updates.', Icon: MessageSquare },
  { channel: 'push', title: 'App notifications', description: 'Alerts on this phone from the HELIXA app.', Icon: Bell },
]

const isOffline = (failure: unknown) =>
  failure instanceof ApiError && (failure.kind === 'network' || failure.kind === 'timeout')

export function describeLoadError(failure: unknown): string {
  if (isOffline(failure)) return "We couldn't reach HELIXA. Please check your connection."
  return "We couldn't load the consent information."
}

export function describeConsentError(failure: unknown): string {
  if (isOffline(failure)) return "We couldn't reach HELIXA. Please check your connection and try again."
  if (failure instanceof ApiError) {
    if (failure.status === 401) return 'Your session has ended. Please sign in again to continue.'
    if (failure.code === 'CONSENT_VERSION_OUTDATED') {
      return 'Our consent wording has just been updated. Please review it again before continuing.'
    }
    if (failure.code === 'REQUIRED_CONSENT_MISSING') return 'Please confirm every required item before continuing.'
  }
  return 'Something went wrong while saving your consent. Please try again.'
}

export const isOutdatedVersion = (failure: unknown) =>
  failure instanceof ApiError && failure.code === 'CONSENT_VERSION_OUTDATED'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** YYYY-MM-DD to "1 Nov 2026", without relying on the phone's locale data. */
export function formatEffectiveDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  if (!year || !month || !day) return isoDate
  return `${day} ${MONTHS[month - 1]} ${year}`
}

export const remainingLabel = (remaining: number) =>
  remaining === 0
    ? 'All required consents confirmed.'
    : `Please confirm ${remaining} more required ${remaining === 1 ? 'item' : 'items'}.`
