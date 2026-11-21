import { useEffect, useSyncExternalStore } from 'react'
import { AppState } from 'react-native'
import { getUnreadCounts } from '../api/notificationsApi'
import type { UnreadCounts } from '../model/types'

const POLL_MS = 60_000

let counts: UnreadCounts = { messages: 0, notifications: 0 }
const listeners = new Set<() => void>()
let watchers = 0
let timer: ReturnType<typeof setInterval> | null = null
let appState: { remove: () => void } | null = null

function set(next: UnreadCounts) {
  if (next.messages === counts.messages && next.notifications === counts.notifications) return
  counts = next
  listeners.forEach((listener) => listener())
}

/** Fetches the counts now; a failed check keeps the last ones. */
export function refreshUnread() {
  return getUnreadCounts()
    .then(set)
    .catch(() => undefined)
}

/** Clears the counts, e.g. on sign-out, so another guest never sees them. */
export function resetUnread() {
  set({ messages: 0, notifications: 0 })
}

function startWatching() {
  watchers += 1
  if (watchers > 1) return
  refreshUnread()
  timer = setInterval(refreshUnread, POLL_MS)
  appState = AppState.addEventListener('change', (state) => {
    if (state === 'active') refreshUnread()
  })
}

function stopWatching() {
  watchers -= 1
  if (watchers > 0) return
  if (timer) clearInterval(timer)
  timer = null
  appState?.remove()
  appState = null
}

/**
 * Unread team replies and notifications, for the bell and the Messages badge. One shared poll (every
 * minute and when the app comes back) however many screens show the counts.
 */
export function useUnread(): UnreadCounts {
  useEffect(() => {
    startWatching()
    return stopWatching
  }, [])
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => counts,
  )
}
