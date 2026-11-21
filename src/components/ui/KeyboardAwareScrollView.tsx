import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react'
import { Keyboard, ScrollView, TextInput, View, type ScrollViewProps } from 'react-native'
import { space } from '../../theme/tokens'

type ScrollHandle = ComponentRef<typeof ScrollView>
type ViewHandle = ComponentRef<typeof View>

interface KeyboardAware {
  /** Scrolls the focused field into the space above the keyboard. */
  revealFocused: () => void
}

const KeyboardAwareContext = createContext<KeyboardAware | null>(null)

/** Lets a field ask its scroll view to bring it into view when it gains focus. */
export const useKeyboardAware = () => useContext(KeyboardAwareContext)

const MARGIN = space[8]

interface KeyboardAwareScrollViewProps extends ScrollViewProps {
  children: ReactNode
}

/**
 * A ScrollView for forms. Android 15+ draws apps behind the keyboard (edge-to-edge),
 * so this adds room below the content while the keyboard is open and keeps the
 * focused field visible, including when "Next" moves between fields.
 */
export const KeyboardAwareScrollView = forwardRef<ScrollHandle, KeyboardAwareScrollViewProps>(
  function KeyboardAwareScrollViewInner({ children, contentContainerStyle, onScroll, onLayout, ...props }, ref) {
    const scrollRef = useRef<ScrollHandle>(null)
    const contentRef = useRef<ViewHandle>(null)
    const offset = useRef(0)
    const viewport = useRef(0)
    const keyboard = useRef(0)
    const [keyboardHeight, setKeyboardHeight] = useState(0)

    useImperativeHandle(ref, () => scrollRef.current as ScrollHandle)

    const revealFocused = useCallback(() => {
      const input = TextInput.State.currentlyFocusedInput() as ViewHandle | null
      const content = contentRef.current
      if (!input || !content || !keyboard.current) return
      input.measureLayout(content, (_x, y, _width, height) => {
        const visible = viewport.current - keyboard.current
        const top = offset.current
        if (y - MARGIN < top) {
          scrollRef.current?.scrollTo({ y: Math.max(0, y - MARGIN), animated: true })
        } else if (y + height + MARGIN > top + visible) {
          scrollRef.current?.scrollTo({ y: y + height + MARGIN - visible, animated: true })
        }
      })
    }, [])

    useEffect(() => {
      const shown = Keyboard.addListener('keyboardDidShow', (event) => {
        keyboard.current = event.endCoordinates.height
        setKeyboardHeight(event.endCoordinates.height)
        requestAnimationFrame(revealFocused)
      })
      const hidden = Keyboard.addListener('keyboardDidHide', () => {
        keyboard.current = 0
        setKeyboardHeight(0)
      })
      return () => {
        shown.remove()
        hidden.remove()
      }
    }, [revealFocused])

    const context = useMemo(() => ({ revealFocused: () => setTimeout(revealFocused, 60) }), [revealFocused])

    return (
      <KeyboardAwareContext.Provider value={context}>
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={32}
          onScroll={(event) => {
            offset.current = event.nativeEvent.contentOffset.y
            onScroll?.(event)
          }}
          onLayout={(event) => {
            viewport.current = event.nativeEvent.layout.height
            onLayout?.(event)
          }}
          contentContainerStyle={contentContainerStyle}
          {...props}
        >
          <View ref={contentRef} collapsable={false}>
            {children}
          </View>
          <View style={{ height: keyboardHeight }} />
        </ScrollView>
      </KeyboardAwareContext.Provider>
    )
  },
)
