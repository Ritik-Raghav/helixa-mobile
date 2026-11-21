import React from 'react'
import { View } from 'react-native'
import { CircleCheck } from 'lucide-react-native'
import { colors } from '../../../../theme/tokens'

/** A small green tick at the end of a confirmed field. */
export function VerifiedMark({ label }: { label: string }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label}>
      <CircleCheck size={18} color={colors.success} strokeWidth={2} />
    </View>
  )
}
