import { useEffect, useState } from 'react'
import { Keyboard } from 'react-native'

/**
 * The open keyboard's height (0 when closed). The app draws edge-to-edge, so the window doesn't shrink for
 * the keyboard; screens with a field pinned to the bottom lift it by this much.
 */
export function useKeyboardHeight() {
  const [height, setHeight] = useState(0)
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', (event) => setHeight(event.endCoordinates.height))
    const hidden = Keyboard.addListener('keyboardDidHide', () => setHeight(0))
    return () => {
      shown.remove()
      hidden.remove()
    }
  }, [])
  return height
}
