import { useCallback, useEffect, useState } from 'react'
import { getConsents } from '../api/consentApi'
import { describeLoadError } from '../model/consentContent'
import type { ConsentSet } from '../model/types'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: ConsentSet }

/** Loads the consent wording in force and the guest's previous choices. */
export function useConsentSet() {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getConsents()
      .then((data) => active && setState({ status: 'ready', data }))
      .catch((failure: unknown) => active && setState({ status: 'error', message: describeLoadError(failure) }))
    return () => {
      active = false
    }
  }, [attempt])

  const reload = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((count) => count + 1)
  }, [])

  return { state, reload }
}
