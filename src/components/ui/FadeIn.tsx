import React, { useEffect, useRef, type ReactNode } from 'react'
import { AccessibilityInfo, Animated, Easing, type StyleProp, type ViewStyle } from 'react-native'

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1)

interface FadeInProps {
  delay?: number
  style?: StyleProp<ViewStyle>
  children: ReactNode
}

/** The website's fade-up entrance: 18px lift and fade, skipped when Reduce motion is on. */
export function FadeIn({ delay = 0, style, children }: FadeInProps) {
  const progress = useRef(new Animated.Value(0)).current

  useEffect(() => {
    let animation: Animated.CompositeAnimation | null = null
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced) return progress.setValue(1)
      animation = Animated.timing(progress, {
        toValue: 1,
        duration: 800,
        delay,
        easing: EASE_OUT,
        useNativeDriver: true,
      })
      animation.start()
    })
    return () => animation?.stop()
  }, [delay, progress])

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [18, 0] })
  return <Animated.View style={[style, { opacity: progress, transform: [{ translateY }] }]}>{children}</Animated.View>
}
