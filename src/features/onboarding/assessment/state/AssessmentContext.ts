import { createContext, useContext } from 'react'
import type { AssessmentDocument } from '../api/assessmentApi'
import type { AnswerValue, Answers, AssessmentTemplate } from '../model/types'

export type SaveState = 'idle' | 'saving' | 'saved' | 'error'

export interface AssessmentState {
  template: AssessmentTemplate
  /** Settled answers: follow-ups of hidden questions are left out. */
  answers: Answers
  setAnswer: (questionId: string, value: AnswerValue) => void
  completedSections: ReadonlySet<string>
  completeSection: (sectionId: string) => void
  currentSection: string | null
  setCurrentSection: (sectionId: string) => void
  save: { state: SaveState; savedAt: Date | null }
  /** Saves anything not yet saved, e.g. before leaving. Never throws. */
  flush: () => Promise<void>
  /** Stops autosave once the assessment has been submitted. */
  markSubmitted: () => void
  documents: readonly AssessmentDocument[]
  setDocuments: (update: (documents: readonly AssessmentDocument[]) => readonly AssessmentDocument[]) => void
}

export const AssessmentContext = createContext<AssessmentState | null>(null)

export function useAssessment(): AssessmentState {
  const state = useContext(AssessmentContext)
  if (!state) throw new Error('useAssessment must be used inside AssessmentProvider')
  return state
}
