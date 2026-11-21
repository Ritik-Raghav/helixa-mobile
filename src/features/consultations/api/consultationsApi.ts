import { api } from '../../../lib/api/client'
import type {
  AvailableSlots,
  ConsultationDetail,
  ConsultationsHub,
  JoinResponse,
  PhoneFallbackResponse,
  PractitionerChoice,
  PractitionerProfile,
  ProgrammeCode,
} from '../model/types'

const byId = (id: string) => `/consultations/${encodeURIComponent(id)}`

/** GET /api/consultations: both programme tracks, past consultations and the booking rules. */
export const getConsultationsHub = () => api<ConsultationsHub>('/consultations')

/** GET /api/consultations/slots: free times for a programme (or for moving one consultation) with the chosen practitioner, in the phone's zone. */
export function getAvailableSlots(
  query: { programme: ProgrammeCode } | { consultationId: string },
  practitioner: PractitionerChoice,
  timezone: string,
) {
  const params = new URLSearchParams({ ...query, practitioner, timezone })
  return api<AvailableSlots>(`/consultations/slots?${params}`)
}

/** POST /api/consultations */
export const bookConsultation = (body: { programme: ProgrammeCode; startsAt: string; practitioner: PractitionerChoice; purpose?: string }) =>
  api<ConsultationDetail>('/consultations', { method: 'POST', body })

/** GET /api/consultations/:id */
export const getConsultation = (id: string) => api<ConsultationDetail>(byId(id))

/** POST /api/consultations/:id/reschedule */
export const rescheduleConsultation = (id: string, body: { startsAt: string; practitioner: PractitionerChoice }) =>
  api<ConsultationDetail>(`${byId(id)}/reschedule`, { method: 'POST', body })

/** GET /api/practitioners: the published practitioner profiles. */
export const getPractitioners = () => api<{ practitioners: PractitionerProfile[] }>('/practitioners').then((data) => data.practitioners)

/** POST /api/consultations/:id/cancel */
export const cancelConsultation = (id: string) => api<ConsultationDetail>(`${byId(id)}/cancel`, { method: 'POST', body: {} })

/** POST /api/consultations/:id/join: enters the waiting room and returns the video credentials (never stored or logged). */
export const joinConsultation = (id: string) => api<JoinResponse>(`${byId(id)}/join`, { method: 'POST', body: {} })

/** POST /api/consultations/:id/phone-fallback: asks the practitioner to phone instead of video. */
export const requestPhoneFallback = (id: string) => api<PhoneFallbackResponse>(`${byId(id)}/phone-fallback`, { method: 'POST', body: {} })
