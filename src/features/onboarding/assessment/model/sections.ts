import type { AssessmentSection, AssessmentTemplate } from './types'

/** The last template section is the review, which takes no answers. */
export const REVIEW_SECTION_ID = 'review'

/** The section that holds the document upload, linked from the review. */
export const DOCUMENTS_SECTION_ID = 'medication-allergies'

/** Sections that take answers (everything except the final review). */
export const answerableSections = (template: AssessmentTemplate): AssessmentSection[] =>
  template.sections.filter((section) => section.id !== REVIEW_SECTION_ID)
