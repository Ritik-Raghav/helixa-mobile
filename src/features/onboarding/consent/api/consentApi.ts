import { api } from '../../../../lib/api/client'
import type { ProgressResponse } from '../../api/types'
import type { ConsentSet, NotificationPreferences } from '../model/types'

/** GET /api/onboarding/consents: the server holds the legal wording, so it is never duplicated in the app. */
export const getConsents = () => api<ConsentSet>('/onboarding/consents')

export interface SubmitConsentsRequest {
  /** Consent version the guest read (must match the server's current version). */
  version: string
  /** Keys of every consent the guest ticked: all required ones plus any optional ones. */
  accepted: string[]
  notificationPreferences: NotificationPreferences
}

/** POST /api/onboarding/consents: records each decision with IP and device. */
export const submitConsents = (body: SubmitConsentsRequest) =>
  api<ProgressResponse>('/onboarding/consents', { method: 'POST', body })
