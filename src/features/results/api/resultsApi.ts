import { api } from '../../../lib/api/client'
import type { ReportDetail, ResultsList } from '../model/types'

/** GET /api/results: every report the guest can see (the server checks the laboratory for new results first). */
export const getResults = () => api<ResultsList>('/results')

/** GET /api/results/:reportId: report details and the values copied from it. */
export const getReport = (reportId: string) => api<ReportDetail>(`/results/${encodeURIComponent(reportId)}`)

/**
 * POST /api/results/:reportId/document-link: a 5-minute link to the original file, opened in the phone's browser
 * (the app has no PDF viewer). `path` is relative to the API base URL.
 */
export const getDocumentLink = (reportId: string) =>
  api<{ path: string; expiresAt: string }>(`/results/${encodeURIComponent(reportId)}/document-link`, { method: 'POST' })
