import { api } from '../../../lib/api/client'
import type { Plan, ProgrammeDetail, ProgrammeSlug, ProgrammesHub } from '../model/types'

/** GET /api/programmes (G30): both programmes, the plan summary, diagnostics and open tasks. */
export const getProgrammesHub = () => api<ProgrammesHub>('/programmes')

/** GET /api/programmes/:slug (G31 / G32): approved content only. */
export const getProgramme = (slug: ProgrammeSlug) => api<ProgrammeDetail>(`/programmes/${slug}`)

/** GET /api/programmes/plan (G33): `plan` is null until a plan has been approved. */
export const getPlan = async () => (await api<{ plan: Plan | null }>('/programmes/plan')).plan

/** PATCH /api/programmes/plan/tasks/:id: tick or untick a non-clinical task. */
export const setTaskDone = async (taskId: string, done: boolean) =>
  (await api<{ plan: Plan | null }>(`/programmes/plan/tasks/${encodeURIComponent(taskId)}`, { method: 'PATCH', body: { done } })).plan
