import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { ApiError } from '../../../lib/api/client'
import { getProfile } from '../api/profileApi'
import type { Profile } from '../model/types'

export type ProfileState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: Profile }

let state: ProfileState = { status: 'loading' }
const listeners = new Set<() => void>()

function set(next: ProfileState) {
  state = next
  listeners.forEach((listener) => listener())
}

/** Puts the profile a change returned, so every Profile screen shows it at once. */
export function setProfile(profile: Profile) {
  set({ status: 'ready', data: profile })
}

/** Loads the profile; a failed refresh keeps what is shown. */
export async function loadProfile() {
  try {
    setProfile(await getProfile())
  } catch (failure) {
    if (state.status === 'ready') return
    set({
      status: 'error',
      message:
        failure instanceof ApiError && failure.kind !== 'http'
          ? "We couldn't reach HELIXA. Please check your connection."
          : "We couldn't load your profile.",
    })
  }
}

/** Forgets the profile, e.g. on sign-out, so another guest never sees it. */
export function resetProfile() {
  set({ status: 'loading' })
}

/** The guest's profile, shared by the overview and every settings screen; loads it on first use. */
export function useProfile() {
  const current = useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => state,
  )
  useEffect(() => {
    if (state.status !== 'ready') loadProfile()
  }, [])
  const retry = useCallback(() => {
    set({ status: 'loading' })
    loadProfile()
  }, [])
  return { state: current, retry, reload: loadProfile }
}
