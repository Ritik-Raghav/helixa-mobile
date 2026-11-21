import React, { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AppState } from 'react-native'
import { saveAssessment, type AssessmentData, type AssessmentDocument, type SaveDraftRequest } from '../api/assessmentApi'
import { pruneHiddenAnswers, settleAnswers } from '../model/evaluate'
import type { AnswerValue, Answers } from '../model/types'
import { AssessmentContext, type AssessmentState, type SaveState } from './AssessmentContext'

const AUTOSAVE_DELAY_MS = 1500
const RETRY_DELAY_MS = 6000

const sameMembers = (a: ReadonlySet<string>, b: readonly string[]) => a.size === b.length && b.every((id) => a.has(id))

/** Holds the draft and autosaves it, like the website (PRD G06). */
export function AssessmentProvider({ initial, children }: { initial: AssessmentData; children: ReactNode }) {
  const { template } = initial
  const [answers, setAnswers] = useState<Answers>(initial.draft.answers)
  const [completedSections, setCompleted] = useState<ReadonlySet<string>>(() => new Set(initial.draft.completedSections))
  const [currentSection, setCurrentSectionState] = useState<string | null>(initial.draft.currentSection)
  const [save, setSave] = useState<{ state: SaveState; savedAt: Date | null }>({ state: 'idle', savedAt: null })
  const [documents, setDocuments] = useState<readonly AssessmentDocument[]>(initial.draft.documents)
  const [revision, setRevision] = useState(0)
  const [failures, setFailures] = useState(0)

  const dirty = useRef(false)
  const inFlight = useRef<Promise<void> | null>(null)
  const latest = useRef<SaveDraftRequest | null>(null)
  const current = useRef(currentSection)
  const submitted = useRef(initial.draft.submitted)

  const payload = useMemo<SaveDraftRequest>(
    () => ({
      templateVersion: template.version,
      answers: pruneHiddenAnswers(template.sections, answers),
      completedSections: [...completedSections],
      currentSection,
    }),
    [answers, completedSections, currentSection, template],
  )
  latest.current = payload

  const persist = useCallback(async () => {
    if (inFlight.current) await inFlight.current
    if (submitted.current || !dirty.current || !latest.current) return
    const body = latest.current
    dirty.current = false
    setSave((prev) => ({ ...prev, state: 'saving' }))
    const run = saveAssessment(body)
      .then((result) => {
        setFailures(0)
        setSave({ state: 'saved', savedAt: new Date(result.savedAt) })
        setCompleted((prev) => (sameMembers(prev, result.completedSections) ? prev : new Set(result.completedSections)))
      })
      .catch(() => {
        if (submitted.current) return
        dirty.current = true
        setFailures((n) => n + 1)
        setSave((prev) => ({ ...prev, state: 'error' }))
      })
      .finally(() => {
        inFlight.current = null
      })
    inFlight.current = run
    await run
  }, [])

  useEffect(() => {
    if (!dirty.current) return
    const timer = setTimeout(persist, failures ? RETRY_DELAY_MS : AUTOSAVE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [payload, persist, revision, failures])

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'active') persist()
    })
    return () => subscription.remove()
  }, [persist])

  const markDirty = useCallback(() => {
    dirty.current = true
    setRevision((n) => n + 1)
  }, [])

  const setAnswer = useCallback(
    (questionId: string, value: AnswerValue) => {
      markDirty()
      setAnswers((prev) => ({ ...prev, [questionId]: value }))
    },
    [markDirty],
  )

  const completeSection = useCallback(
    (sectionId: string) => {
      markDirty()
      setCompleted((prev) => (prev.has(sectionId) ? prev : new Set(prev).add(sectionId)))
    },
    [markDirty],
  )

  const setCurrentSection = useCallback(
    (sectionId: string) => {
      if (current.current === sectionId) return
      current.current = sectionId
      markDirty()
      setCurrentSectionState(sectionId)
    },
    [markDirty],
  )

  const markSubmitted = useCallback(() => {
    submitted.current = true
    dirty.current = false
  }, [])

  // Raw answers keep hidden follow-ups so re-ticking a parent restores them;
  // everything else reads the settled answers.
  const visibleAnswers = useMemo(() => settleAnswers(template.sections, answers), [answers, template])

  const value = useMemo<AssessmentState>(
    () => ({
      template,
      answers: visibleAnswers,
      setAnswer,
      completedSections,
      completeSection,
      currentSection,
      setCurrentSection,
      save,
      flush: persist,
      markSubmitted,
      documents,
      setDocuments,
    }),
    [template, visibleAnswers, setAnswer, completedSections, completeSection, currentSection, setCurrentSection, save, persist, markSubmitted, documents],
  )

  return <AssessmentContext.Provider value={value}>{children}</AssessmentContext.Provider>
}
