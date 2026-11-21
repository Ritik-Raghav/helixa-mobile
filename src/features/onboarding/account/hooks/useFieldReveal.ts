import { useCallback, useRef, type ComponentRef } from 'react'
import type { ScrollView, View } from 'react-native'
import type { FormInputHandle } from '../../../../components/ui/form'
import { space } from '../../../../theme/tokens'
import type { AccountField } from '../model/accountForm'

type ViewHandle = ComponentRef<typeof View>

/**
 * Scrolls a long form to a field (e.g. the first one with an error) and focuses it when it takes text.
 * Wrap each field in a View with `ref={anchor(field)}` and pass `ref={input(field)}` to text inputs.
 */
export function useFieldReveal() {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const contentRef = useRef<ViewHandle>(null)
  const anchors = useRef<Partial<Record<AccountField, ViewHandle | null>>>({})
  const inputs = useRef<Partial<Record<AccountField, FormInputHandle | null>>>({})

  const anchor = useCallback(
    (field: AccountField) => (node: ViewHandle | null) => {
      anchors.current[field] = node
    },
    [],
  )

  const input = useCallback(
    (field: AccountField) => (node: FormInputHandle | null) => {
      inputs.current[field] = node
    },
    [],
  )

  const focus = useCallback((field: AccountField) => inputs.current[field]?.focus(), [])

  const reveal = useCallback((field: AccountField) => {
    const node = anchors.current[field]
    const content = contentRef.current
    if (!node || !content) return
    node.measureLayout(content, (_x, y) => {
      scrollRef.current?.scrollTo({ y: Math.max(0, y - space[12]), animated: true })
      setTimeout(() => inputs.current[field]?.focus(), 350)
    })
  }, [])

  return { scrollRef, contentRef, anchor, input, focus, reveal }
}

export type FieldReveal = ReturnType<typeof useFieldReveal>
