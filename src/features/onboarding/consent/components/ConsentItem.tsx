import React, { useEffect, useRef, useState } from 'react'
import { Animated, LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native'
import { ChevronDown } from 'lucide-react-native'
import { Checkbox } from '../../../../components/ui/Checkbox'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'
import type { ConsentDefinition } from '../model/types'

interface ConsentItemProps {
  consent: ConsentDefinition
  checked: boolean
  onChange: (checked: boolean) => void
}

/** One consent: checkbox, Required/Optional tag, summary and the full wording on request. */
export function ConsentItem({ consent, checked, onChange }: ConsentItemProps) {
  const [open, setOpen] = useState(false)
  const rotation = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(rotation, { toValue: open ? 1 : 0, duration: 350, useNativeDriver: true }).start()
  }, [open, rotation])

  const toggleFullText = () => {
    LayoutAnimation.configureNext(LayoutAnimation.create(300, 'easeInEaseOut', 'opacity'))
    setOpen((current) => !current)
  }

  return (
    <View style={[styles.item, checked && styles.itemChecked]}>
      <View style={styles.tagRow}>
        <Text style={[styles.tag, consent.required ? styles.tagRequired : styles.tagOptional]}>
          {consent.required ? 'Required' : 'Optional'}
        </Text>
      </View>

      <Checkbox checked={checked} onChange={onChange} label={consent.title} labelStyle={styles.title} />

      <View style={styles.body}>
        {consent.summary ? <Text style={styles.summary}>{consent.summary}</Text> : null}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={`${open ? 'Hide' : 'Read'} the full text: ${consent.title}`}
          onPress={toggleFullText}
          hitSlop={8}
          style={styles.more}
        >
          <Text style={styles.moreText}>{open ? 'Hide full text' : 'Read full text'}</Text>
          <Animated.View
            style={{ transform: [{ rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}
          >
            <ChevronDown size={14} color={colors.gold} />
          </Animated.View>
        </Pressable>
        {open && <Text style={styles.fullText}>{consent.body}</Text>}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  item: {
    paddingTop: space[3],
    paddingBottom: space[4],
    paddingHorizontal: space[4],
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: radius.lg,
    backgroundColor: colors.ivorySoft,
  },
  itemChecked: {
    borderColor: 'rgba(30, 74, 72, 0.18)',
    backgroundColor: colors.tealTint,
  },
  tagRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: -space[1],
  },
  tag: {
    paddingVertical: 3,
    paddingHorizontal: space[2],
    borderRadius: radius.pill,
    overflow: 'hidden',
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  tagRequired: {
    color: colors.teal,
    backgroundColor: colors.neutralBg,
  },
  tagOptional: {
    color: colors.textMuted,
    backgroundColor: colors.ivoryDeep,
  },
  title: {
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    lineHeight: 22,
  },
  body: {
    gap: space[2],
    paddingLeft: 22 + space[3],
  },
  summary: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
    paddingVertical: space[1],
  },
  moreText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    letterSpacing: 0.3,
    color: colors.gold,
  },
  fullText: {
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 22,
    color: colors.text,
  },
})
