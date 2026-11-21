import React, { useEffect, useRef, useState, type ReactNode } from 'react'
import { Animated, Dimensions, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, duration, fonts, radius, space } from '../../theme/tokens'

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1)
const SCREEN_HEIGHT = Dimensions.get('window').height

interface BottomSheetProps {
  visible: boolean
  title: string
  onClose: () => void
  /** Leave out the heading when the content brings its own (the title is still read out). */
  hideTitle?: boolean
  children: ReactNode
}

/** A sheet that slides up over a soft teal backdrop. Closes on backdrop tap or the back button. */
export function BottomSheet({ visible, title, onClose, hideTitle = false, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets()
  const progress = useRef(new Animated.Value(0)).current
  const [mounted, setMounted] = useState(visible)

  useEffect(() => {
    if (visible) setMounted(true)
    Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: visible ? 380 : duration.base,
      easing: EASE_OUT,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !visible) setMounted(false)
    })
  }, [visible, progress])

  if (!mounted) return null

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [SCREEN_HEIGHT * 0.6, 0] })

  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent onRequestClose={onClose} animationType="none">
      <Animated.View style={[styles.backdrop, { opacity: progress }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        style={[styles.sheet, { paddingBottom: insets.bottom + space[4], transform: [{ translateY }] }]}
        accessibilityViewIsModal
        accessibilityLabel={hideTitle ? title : undefined}
      >
        <View style={styles.handle} />
        {hideTitle ? null : (
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
        )}
        {children}
      </Animated.View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(19, 48, 47, 0.32)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '72%',
    paddingTop: space[3],
    borderTopLeftRadius: radius.xl + 4,
    borderTopRightRadius: radius.xl + 4,
    backgroundColor: colors.ivorySoft,
    shadowColor: colors.teal,
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -8 },
    elevation: 16,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  title: {
    marginTop: space[4],
    marginBottom: space[2],
    paddingHorizontal: space[6],
    fontFamily: fonts.serif,
    fontSize: 26,
    color: colors.teal,
  },
})
