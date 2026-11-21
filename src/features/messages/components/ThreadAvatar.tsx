import React from 'react'
import { StyleSheet, View } from 'react-native'
import { PractitionerAvatar } from '../../programmes/components/PractitionerAvatar'
import type { StaffPerson, TopicKey } from '../model/types'
import { TOPIC_ICONS, TOPIC_LOOK } from '../model/visuals'

/** The team member's published portrait, or the topic's icon disc (sage or rose for the programmes). */
export function ThreadAvatar({ topic, staff, size = 44 }: { topic: TopicKey; staff: StaffPerson | null; size?: number }) {
  if (staff?.photoUrl) return <PractitionerAvatar photoUrl={staff.photoUrl} size={size} />
  const Icon = TOPIC_ICONS[topic]
  const look = TOPIC_LOOK[topic]
  return (
    <View
      style={[styles.disc, { width: size, height: size, borderRadius: size / 2, backgroundColor: look.bg, borderColor: look.border }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Icon size={size * 0.42} color={look.fg} strokeWidth={1.6} />
    </View>
  )
}

const styles = StyleSheet.create({
  disc: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
})
