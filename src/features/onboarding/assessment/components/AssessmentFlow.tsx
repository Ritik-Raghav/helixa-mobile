import React, { useCallback, useEffect, useState } from 'react'
import { BackHandler } from 'react-native'
import { ApiError } from '../../../../lib/api/client'
import { getMe } from '../../../auth/api/authApi'
import { useSession } from '../../../auth/session/SessionContext'
import type { ProgressResponse } from '../../api/types'
import { submitAssessment } from '../api/assessmentApi'
import { pruneHiddenAnswers } from '../model/evaluate'
import { REVIEW_SECTION_ID } from '../model/sections'
import { useAssessment } from '../state/AssessmentContext'
import { ReviewView } from './ReviewView'
import { SectionView } from './SectionView'
import { SubmittedView } from './SubmittedView'

function describeSubmitError(failure: unknown): string {
  if (failure instanceof ApiError) {
    if (failure.kind !== 'http') return "We couldn't reach HELIXA. Your answers are saved; please check your connection and try again."
    if (failure.status === 401) return 'Your session has ended. Please sign in again to submit.'
    if (failure.code === 'ASSESSMENT_INCOMPLETE') return 'Some required answers are still missing. Please complete them first.'
    if (failure.code === 'TEMPLATE_OUTDATED') return 'The assessment has just been updated. Please close and reopen HELIXA to continue.'
    if (failure.code === 'ASSESSMENT_SUBMITTED') return 'Your assessment has already been submitted.'
  }
  return 'Something went wrong while submitting. Your answers are saved; please try again.'
}

/** Moves between sections, the review and the confirmation, keeping the server's current section in step. */
export function AssessmentFlow({ alreadySubmittedAt }: { alreadySubmittedAt: Date | null }) {
  const { template, answers, currentSection, setCurrentSection, markSubmitted } = useAssessment()
  const { applyProgress } = useSession()
  const [view, setView] = useState(() =>
    currentSection && template.sections.some((section) => section.id === currentSection) ? currentSection : template.sections[0].id,
  )
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [received, setReceived] = useState<{ at: Date; progress: ProgressResponse | null } | null>(() =>
    alreadySubmittedAt ? { at: alreadySubmittedAt, progress: null } : null,
  )

  const navigate = useCallback(
    (sectionId: string) => {
      setSubmitError(null)
      setView(sectionId)
      setCurrentSection(sectionId)
    },
    [setCurrentSection],
  )

  // The phone's Back button steps back through the sections instead of leaving the app.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (received || submitting) return false
      const index = template.sections.findIndex((section) => section.id === view)
      if (index <= 0) return false
      navigate(template.sections[index - 1].id)
      return true
    })
    return () => subscription.remove()
  }, [navigate, received, submitting, template, view])

  const submit = async () => {
    if (submitting) return
    setSubmitting(true)
    setSubmitError(null)
    try {
      const progress = await submitAssessment({
        templateVersion: template.version,
        answers: pruneHiddenAnswers(template.sections, answers),
        confirmed: true,
      })
      markSubmitted()
      setReceived({ at: new Date(), progress })
    } catch (failure) {
      setSubmitError(describeSubmitError(failure))
    } finally {
      setSubmitting(false)
    }
  }

  const continueToDiagnostics = async () => {
    setSubmitError(null)
    if (received?.progress) return applyProgress(received.progress)
    try {
      applyProgress(await getMe())
    } catch {
      setSubmitError("We couldn't reach HELIXA. Please check your connection and try again.")
    }
  }

  if (received) return <SubmittedView submittedAt={received.at} error={submitError} onContinue={continueToDiagnostics} />

  if (view === REVIEW_SECTION_ID) {
    return <ReviewView onNavigate={navigate} submitting={submitting} error={submitError} onSubmit={submit} />
  }

  const section = template.sections.find((s) => s.id === view) ?? template.sections[0]
  return <SectionView key={section.id} section={section} onNavigate={navigate} />
}
