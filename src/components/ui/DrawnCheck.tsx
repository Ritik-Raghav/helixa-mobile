import React, { useEffect, useRef } from 'react'
import { AccessibilityInfo, Animated, Easing } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { colors } from '../../theme/tokens'

const AnimatedCircle = Animated.createAnimatedComponent(Circle)
const AnimatedPath = Animated.createAnimatedComponent(Path)
const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1)
const CIRCLE_LENGTH = 2 * Math.PI * 30
const TICK_LENGTH = 40

/** A gold circle that draws itself, then a teal tick: the confirmation mark used after a step is submitted. */
export function DrawnCheck() {
  const circle = useRef(new Animated.Value(0)).current
  const tick = useRef(new Animated.Value(0)).current

  useEffect(() => {
    let animation: Animated.CompositeAnimation | null = null
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced) {
        circle.setValue(1)
        tick.setValue(1)
        return
      }
      animation = Animated.sequence([
        Animated.delay(200),
        Animated.timing(circle, { toValue: 1, duration: 1000, easing: EASE_OUT, useNativeDriver: false }),
        Animated.timing(tick, { toValue: 1, duration: 500, easing: EASE_OUT, useNativeDriver: false }),
      ])
      animation.start()
    })
    return () => animation?.stop()
  }, [circle, tick])

  return (
    <Svg width={72} height={72} viewBox="0 0 64 64" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <AnimatedCircle
        cx={32}
        cy={32}
        r={30}
        fill="none"
        stroke={colors.gold}
        strokeWidth={1.5}
        strokeDasharray={`${CIRCLE_LENGTH} ${CIRCLE_LENGTH}`}
        strokeDashoffset={circle.interpolate({ inputRange: [0, 1], outputRange: [CIRCLE_LENGTH, 0] })}
        rotation={-90}
        origin="32, 32"
      />
      <AnimatedPath
        d="M20 33.5l8 8 16-17"
        fill="none"
        stroke={colors.teal}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={`${TICK_LENGTH} ${TICK_LENGTH}`}
        strokeDashoffset={tick.interpolate({ inputRange: [0, 1], outputRange: [TICK_LENGTH, 0] })}
      />
    </Svg>
  )
}

