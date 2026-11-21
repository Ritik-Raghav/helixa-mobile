import { useEffect, useRef } from 'react'
import { AppState } from 'react-native'
import { useIsFocused } from '@react-navigation/native'

/**
 * Runs `check` when the app comes back to the foreground and, with an `intervalMs`, every so often while the
 * screen is focused and the app is open.
 */
export function usePolling(check: () => void, intervalMs: number | null) {
  const focused = useIsFocused()
  const latest = useRef(check)
  latest.current = check

  useEffect(() => {
    if (!focused) return
    const timer = intervalMs === null ? null : setInterval(() => latest.current(), intervalMs)
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') latest.current()
    })
    return () => {
      if (timer) clearInterval(timer)
      subscription.remove()
    }
  }, [focused, intervalMs])
}
