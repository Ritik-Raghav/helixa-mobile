import { answerableQuestions, hasAnswer, isStringList, missingRequired } from './evaluate'
import type { AnswerQuestion, AnswerValue, Answers, AssessmentSection, RepeatItem } from './types'

export type SectionStatus = 'complete' | 'missing' | 'optional-complete' | 'optional-empty' | 'not-started'

export interface SectionReview {
  section: AssessmentSection
  status: SectionStatus
  missing: number
  /** First few answers in plain language. Empty for sensitive sections. */
  highlights: string[]
}

const MAX_HIGHLIGHTS = 3

const optionLabel = (question: AnswerQuestion, value: string) =>
  'options' in question ? (question.options.find((o) => o.value === value)?.label ?? value) : value

function answerText(question: AnswerQuestion, value: AnswerValue): string {
  switch (question.type) {
    case 'yesNo':
      return value ? 'Yes' : 'No'
    case 'measurement':
      return `${value} ${question.measure === 'height' ? 'cm' : 'kg'}`
    case 'number':
      return question.unit ? `${value} ${question.unit}` : String(value)
    case 'multiChoice':
      return isStringList(value) ? value.map((v) => optionLabel(question, v)).join(', ') : ''
    case 'singleChoice': {
      const label = optionLabel(question, String(value))
      return question.layout === 'scale' && /^\d+$/.test(String(value)) ? `${value}/5 · ${label}` : label
    }
    case 'repeatGroup': {
      const items = value as RepeatItem[]
      return items
        .map((item) => item[question.fields[0].id])
        .filter(Boolean)
        .join(', ')
    }
    default:
      return String(value)
  }
}

/** A few answers in plain language for the review cards. Yes/No answers need their question, so they are left out. */
function highlights(section: AssessmentSection, answers: Answers): string[] {
  if (section.sensitive) return []
  return answerableQuestions(section, answers)
    .filter((q) => q.type !== 'longText' && q.type !== 'yesNo' && hasAnswer(answers[q.id]))
    .slice(0, MAX_HIGHLIGHTS)
    .map((q) => answerText(q, answers[q.id] as AnswerValue))
    .filter((text) => text.length > 0)
}

export function reviewSection(section: AssessmentSection, answers: Answers, completed: boolean): SectionReview {
  const questions = answerableQuestions(section, answers)
  const missing = missingRequired(section, answers).length
  const answered = questions.some((q) => hasAnswer(answers[q.id]))
  const optional = !questions.some((q) => q.required)

  const status: SectionStatus = optional
    ? answered || completed
      ? 'optional-complete'
      : 'optional-empty'
    : missing === 0
      ? 'complete'
      : answered
        ? 'missing'
        : 'not-started'

  return { section, status, missing, highlights: highlights(section, answers) }
}
