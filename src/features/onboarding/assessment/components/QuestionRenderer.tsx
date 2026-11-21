import React from 'react'
import { isStringList } from '../model/evaluate'
import type { Question, RepeatItem } from '../model/types'
import { useAssessment } from '../state/AssessmentContext'
import { ChoicePills } from '../../../../components/ui/ChoicePills'
import { DocumentUploader } from './DocumentUploader'
import { BlockHeading, RegistrationSummary } from './InfoBlocks'
import { MeasurementInput } from './MeasurementInput'
import { NumberInput } from './NumberInput'
import { QuestionCard } from './QuestionCard'
import { RepeatGroupInput } from './RepeatGroupInput'
import { ScaleInput } from './ScaleInput'
import { TextAnswer } from './TextAnswer'

const YES_NO = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
]

const ERROR_TEXT: Partial<Record<Question['type'], string>> = {
  measurement: 'Please enter a value in the usual range.',
  number: 'Please enter a number in the range shown.',
  shortText: 'Please answer this question.',
  longText: 'Please answer this question.',
  multiChoice: 'Please choose at least one option.',
  repeatGroup: 'Please complete the required details.',
}

/** Maps a template question to its control (architecture §4.4), like the website's QuestionRenderer. */
export function QuestionRenderer({ question, showError }: { question: Question; showError: boolean }) {
  const { answers, setAnswer } = useAssessment()

  if (question.type === 'registrationSummary') return <RegistrationSummary />
  if (question.type === 'heading') return <BlockHeading label={question.label} hint={question.hint} />
  if (question.type === 'documentUpload') {
    return (
      <QuestionCard label={question.label} hint={question.hint} required={false}>
        <DocumentUploader />
      </QuestionCard>
    )
  }

  const value = answers[question.id] ?? null
  const error = showError ? (ERROR_TEXT[question.type] ?? 'Please choose an answer.') : undefined
  const set = (next: Parameters<typeof setAnswer>[1]) => setAnswer(question.id, next)

  const control = (() => {
    switch (question.type) {
      case 'shortText':
      case 'longText':
        return (
          <TextAnswer
            value={typeof value === 'string' ? value : ''}
            onChange={set}
            multiline={question.type === 'longText'}
            maxLength={question.maxLength}
            placeholder={question.placeholder}
            accessibilityLabel={question.label}
            invalid={showError}
          />
        )
      case 'singleChoice':
        return question.layout === 'scale' ? (
          <ScaleInput options={question.options} value={typeof value === 'string' ? value : null} onChange={set} invalid={showError} />
        ) : (
          <ChoicePills
            options={question.options}
            selected={typeof value === 'string' ? [value] : []}
            onChange={([next]) => set(next)}
            invalid={showError}
          />
        )
      case 'multiChoice':
        return (
          <ChoicePills
            multiple
            options={question.options}
            selected={isStringList(value) ? value : []}
            onChange={(next) => set(next.length ? next : null)}
            invalid={showError}
          />
        )
      case 'yesNo':
        return (
          <ChoicePills
            options={YES_NO}
            selected={value === true ? ['yes'] : value === false ? ['no'] : []}
            onChange={([next]) => set(next === 'yes')}
            invalid={showError}
          />
        )
      case 'measurement':
        return (
          <MeasurementInput
            measure={question.measure}
            value={typeof value === 'number' ? value : null}
            onChange={set}
            accessibilityLabel={question.label}
            invalid={showError}
          />
        )
      case 'number':
        return (
          <NumberInput
            value={typeof value === 'number' ? value : null}
            onChange={set}
            min={question.min}
            max={question.max}
            step={question.step}
            unit={question.unit}
            accessibilityLabel={question.label}
            invalid={showError}
          />
        )
      case 'repeatGroup':
        return (
          <RepeatGroupInput
            itemLabel={question.itemLabel}
            addLabel={question.addLabel}
            maxItems={question.maxItems}
            fields={question.fields}
            value={Array.isArray(value) ? (value as RepeatItem[]) : []}
            onChange={set}
            showErrors={showError}
          />
        )
    }
  })()

  return (
    <QuestionCard
      label={question.label}
      hint={question.hint}
      why={'why' in question ? question.why : undefined}
      required={question.required}
      error={error}
    >
      {control}
    </QuestionCard>
  )
}
