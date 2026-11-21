import { useCallback, useMemo, useState } from 'react'
import { useSession } from '../../../auth/session/SessionContext'
import { submitConsents } from '../api/consentApi'
import { describeConsentError, isOutdatedVersion } from '../model/consentContent'
import type { ConsentSet, NotificationChannel, NotificationPreferences } from '../model/types'

/**
 * G05: tick consents, set channels, save. Starts from the guest's own previous
 * choices for this version; nothing is ever ticked by default (BR-15).
 */
export function useConsentForm(set: ConsentSet, onOutdated: () => void) {
  const { applyProgress } = useSession()
  const [accepted, setAccepted] = useState<ReadonlySet<string>>(() => new Set(set.accepted))
  const [preferences, setPreferences] = useState<NotificationPreferences>(set.notificationPreferences)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const required = useMemo(() => set.consents.filter((consent) => consent.required), [set.consents])
  const requiredDone = required.filter((consent) => accepted.has(consent.key)).length
  const requiredTotal = required.length
  const ready = requiredDone === requiredTotal

  const toggle = useCallback((key: string, checked: boolean) => {
    setAccepted((current) => {
      const next = new Set(current)
      if (checked) next.add(key)
      else next.delete(key)
      return next
    })
    setError(null)
  }, [])

  const setPreference = useCallback((channel: NotificationChannel, enabled: boolean) => {
    setPreferences((current) => ({ ...current, [channel]: enabled }))
  }, [])

  const submit = useCallback(async () => {
    if (!ready || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      applyProgress(
        await submitConsents({ version: set.version, accepted: [...accepted], notificationPreferences: preferences }),
      )
    } catch (failure) {
      setSubmitting(false)
      if (isOutdatedVersion(failure)) return onOutdated()
      setError(describeConsentError(failure))
    }
  }, [accepted, applyProgress, onOutdated, preferences, ready, set.version, submitting])

  return { accepted, toggle, preferences, setPreference, requiredDone, requiredTotal, ready, submit, submitting, error }
}
