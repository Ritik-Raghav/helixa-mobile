import { api } from '../../../lib/api/client'
import type { Schedule, ScheduleDetail } from '../model/types'

const one = (id: string) => `/schedule/${encodeURIComponent(id)}`

/** GET /api/schedule: everything between two instants (cancelled items left out). */
export const getSchedule = (from: Date, to: Date) =>
  api<Schedule>(`/schedule?from=${encodeURIComponent(from.toISOString())}&to=${encodeURIComponent(to.toISOString())}`)

/** GET /api/schedule/:id (G38) */
export const getScheduleItem = (id: string) => api<ScheduleDetail>(one(id))

/** POST /api/schedule/:id/acknowledge-change: the guest has seen a change (G40). */
export const acknowledgeChange = (id: string) => api<ScheduleDetail>(`${one(id)}/acknowledge-change`, { method: 'POST', body: {} })
