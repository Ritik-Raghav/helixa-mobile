/**
 * Data-driven questionnaire (architecture §4.4), the same shapes as the website
 * (helix-frontend/.../assessment/model/types.ts). Keep the two in step.
 */
export type ScalarAnswer = string | number | boolean | null
/** One entry of a repeatable group, e.g. a medication: field id → value. */
export type RepeatItem = Record<string, string>
export type AnswerValue = ScalarAnswer | string[] | RepeatItem[]
export type Answers = Record<string, AnswerValue>

/**
 * Show a question only when another answer matches: `equals` one of the given
 * values, or (for multi-choice answers) `includes` / `excludes` an option.
 */
export type ShowIf =
  | { questionId: string; equals: ScalarAnswer | readonly ScalarAnswer[] }
  | { questionId: string; includes: string }
  | { questionId: string; excludes: string }

export interface ChoiceOption {
  value: string
  label: string
  /** Selecting it clears every other option (e.g. "None of these"). */
  exclusive?: boolean
}

interface QuestionBase {
  id: string
  label: string
  /** Short guidance under the label. */
  hint?: string
  /** Shown behind "Why we ask this". */
  why?: string
  required: boolean
  showIf?: ShowIf
}

export type Question =
  | (QuestionBase & {
      type: 'shortText'
      placeholder?: string
      maxLength?: number
      autoComplete?: string
    })
  | (QuestionBase & {
      type: 'singleChoice'
      options: readonly ChoiceOption[]
      /** `scale`: an ordered 1–5 rating shown as equal-width numbered steps. */
      layout?: 'scale'
    })
  | (QuestionBase & {
      type: 'number'
      min: number
      max: number
      step: number
      unit?: string
    })
  | (QuestionBase & { type: 'multiChoice'; options: readonly ChoiceOption[] })
  | (QuestionBase & {
      type: 'longText'
      placeholder?: string
      maxLength?: number
    })
  | (QuestionBase & {
      type: 'repeatGroup'
      itemLabel: string
      addLabel: string
      maxItems?: number
      fields: readonly RepeatField[]
    })
  | { type: 'documentUpload'; id: string; label: string; hint?: string }
  /** Starts a block within a section (e.g. Energy, Sleep, Stress). Display only. */
  | { type: 'heading'; id: string; label: string; hint?: string; showIf?: ShowIf }
  | (QuestionBase & { type: 'yesNo' })
  | (QuestionBase & { type: 'measurement'; measure: 'height' | 'weight' })
  | { type: 'registrationSummary'; id: string }

export type QuestionType = Question['type']

export type RepeatField =
  | {
      id: string
      type: 'text'
      label: string
      required: boolean
      placeholder?: string
      maxLength?: number
    }
  | {
      id: string
      type: 'select'
      label: string
      required: boolean
      options: readonly ChoiceOption[]
    }
  | { id: string; type: 'month'; label: string; required: boolean }

/** Question kinds that don't store an answer (read-only blocks, block headings, uploads). */
export type DisplayQuestion = Extract<Question, { type: 'registrationSummary' | 'documentUpload' | 'heading' }>
export type AnswerQuestion = Exclude<Question, DisplayQuestion>

export interface AssessmentSection {
  id: string
  title: string
  description: string
  /** Sensitive sections show a privacy notice and a "Private" tag (PRD G06-D). */
  sensitive?: boolean
  questions: readonly Question[]
}

/** Professionally configured urgent-care guidance (BR-21), shown as soon as an answer matches. */
export interface UrgentSafetyRule {
  id: string
  when: { questionId: string; includesAny: readonly string[] }
  title: string
  message: string
}

export interface AssessmentTemplate {
  version: string
  sections: readonly AssessmentSection[]
  urgentSafetyRules: readonly UrgentSafetyRule[]
}
