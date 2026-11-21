import { api, upload, type UploadFile } from '../../../../lib/api/client'
import type { ProgressResponse } from '../../api/types'
import type { Answers, AssessmentTemplate } from '../model/types'

export interface AssessmentDocument {
  id: string
  fileName: string
  mimeType: string
  sizeBytes: number
  uploadedAt: string
}

export interface AssessmentDraft {
  answers: Answers
  completedSections: string[]
  currentSection: string | null
  submitted: boolean
  submittedAt: string | null
  documents: AssessmentDocument[]
}

/** GET /api/onboarding/assessment: the template for this guest's route plus their saved draft. */
export interface AssessmentData {
  template: AssessmentTemplate
  draft: AssessmentDraft
}

export const getAssessment = () => api<AssessmentData>('/onboarding/assessment')

export interface SaveDraftRequest {
  templateVersion: string
  answers: Answers
  completedSections: string[]
  currentSection: string | null
}

/** PATCH /api/onboarding/assessment: autosave. The server returns the sections it accepts as complete. */
export const saveAssessment = (body: SaveDraftRequest) =>
  api<{ savedAt: string; completedSections: string[] }>('/onboarding/assessment', { method: 'PATCH', body })

/** POST /api/onboarding/assessment/submit: locks the assessment and completes the onboarding step. */
export const submitAssessment = (body: { templateVersion: string; answers: Answers; confirmed: true }) =>
  api<ProgressResponse>('/onboarding/assessment/submit', { method: 'POST', body })

/** POST /api/onboarding/assessment/documents (multipart, field `file`). */
export const uploadDocument = async (file: UploadFile, onProgress: (fraction: number) => void) =>
  (await upload<{ document: AssessmentDocument }>('/onboarding/assessment/documents', file, onProgress)).document

/** DELETE /api/onboarding/assessment/documents/:id */
export const deleteDocument = (id: string) =>
  api<void>(`/onboarding/assessment/documents/${id}`, { method: 'DELETE' })
