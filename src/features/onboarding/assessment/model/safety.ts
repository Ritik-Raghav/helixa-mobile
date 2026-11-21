import { isStringList } from './evaluate'
import type { Answers, AssessmentSection, AssessmentTemplate, UrgentSafetyRule } from './types'

/** Urgent-care rules matched by the current answers (BR-21). Mirrors the server's check. */
export function triggeredSafetyRules(template: AssessmentTemplate, answers: Answers): UrgentSafetyRule[] {
  return template.urgentSafetyRules.filter((rule) => {
    const value = answers[rule.when.questionId]
    return isStringList(value) && rule.when.includesAny.some((option) => value.includes(option))
  })
}

/** Rules whose trigger question belongs to this section. */
export function sectionSafetyRules(template: AssessmentTemplate, section: AssessmentSection, answers: Answers) {
  const ids = new Set(section.questions.map((q) => q.id))
  return triggeredSafetyRules(template, answers).filter((rule) => ids.has(rule.when.questionId))
}
