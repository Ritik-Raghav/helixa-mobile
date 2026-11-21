import React from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import HelixaVideoView from '../../../native/HelixaVideoViewNativeComponent'
import { videoSupported } from './videoCall'

interface VideoViewProps {
  /** The guest's own camera (mirrored while the front camera is on) or the practitioner's. */
  source: 'local' | 'remote'
  style?: StyleProp<ViewStyle>
}

/** One camera of the current call, filling its box. Decorative for screen readers: the screen says who is shown. */
export function VideoView({ source, style }: VideoViewProps) {
  if (!videoSupported) return null
  return <HelixaVideoView source={source} style={style} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
}
