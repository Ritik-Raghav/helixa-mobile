import { api } from '../../../lib/api/client'
import type { AddressValues } from '../../onboarding/diagnostics/model/addressForm'
import type {
  AddressKind,
  ConsentOverview,
  ContactChange,
  ContactResult,
  NotificationChannels,
  Profile,
  SignedInSession,
} from '../model/types'

type AddressPayload = Omit<AddressValues, 'line2' | 'region' | 'accessNotes'> & {
  line2: string | null
  region: string | null
  accessNotes: string | null
}

/** GET /api/profile */
export const getProfile = () => api<Profile>('/profile')

/** PATCH /api/profile/contact: returns the profile and the refreshed signed-in user. */
export const updateContact = (change: ContactChange) => api<ContactResult>('/profile/contact', { method: 'PATCH', body: change })

export const saveAddress = (type: AddressKind, address: AddressPayload) =>
  api<Profile>(`/profile/addresses/${type}`, { method: 'PUT', body: address })

export const removeAddress = (type: AddressKind) => api<Profile>(`/profile/addresses/${type}`, { method: 'DELETE' })

export const saveNotifications = (channels: NotificationChannels) =>
  api<Profile>('/profile/notifications', { method: 'PUT', body: channels })

export const getConsents = () => api<ConsentOverview>('/profile/consents')

/** Optional consents only; required ones are confirmed with `reviewConsents`. */
export const setConsent = (key: string, accepted: boolean) =>
  api<ConsentOverview>(`/profile/consents/${encodeURIComponent(key)}`, { method: 'PUT', body: { accepted } })

export const reviewConsents = (version: string) => api<ConsentOverview>('/profile/consents/review', { method: 'POST', body: { version } })

export const getSessions = () => api<{ sessions: SignedInSession[] }>('/profile/sessions').then((data) => data.sessions)

export const endSession = (id: string) =>
  api<{ sessions: SignedInSession[] }>(`/profile/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' }).then((data) => data.sessions)

export const endOtherSessions = () =>
  api<{ sessions: SignedInSession[] }>('/profile/sessions/revoke-others', { method: 'POST', body: {} }).then((data) => data.sessions)

/** Signs out every other device; this one stays signed in. */
export const changePassword = (currentPassword: string, newPassword: string) =>
  api<{ sessions: SignedInSession[] }>('/profile/password', { method: 'POST', body: { currentPassword, newPassword } }).then(
    (data) => data.sessions,
  )

export const requestRouteChange = (reason?: string) => api<Profile>('/profile/route-change', { method: 'POST', body: { reason } })

export const withdrawRouteChange = () => api<Profile>('/profile/route-change', { method: 'DELETE' })

export const requestExport = () => api<Profile>('/profile/export', { method: 'POST', body: {} })

export const requestClosure = (currentPassword: string) =>
  api<Profile>('/profile/closure', { method: 'POST', body: { currentPassword, confirmation: 'CLOSE' } })

export const withdrawClosure = () => api<Profile>('/profile/closure', { method: 'DELETE' })
