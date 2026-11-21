import React, { useState } from 'react'
import { Image, StyleSheet, View } from 'react-native'
import { UserRound } from 'lucide-react-native'
import { API_BASE_URL } from '../../../config/env'
import { colors } from '../../../theme/tokens'

/** CDN links are used as they are; API paths (published photos) go through the API. */
const photoSrc = (path: string | null) => (!path ? null : /^https?:\/\//.test(path) ? path : `${API_BASE_URL}${path}`)

/** Round portrait with a gold ring; a quiet person icon when there's no photo. The name is always shown beside it. */
export function PractitionerAvatar({ photoUrl, size = 40 }: { photoUrl: string | null; size?: number }) {
  const [failed, setFailed] = useState(false)
  const src = photoSrc(photoUrl)
  const frame = { width: size, height: size, borderRadius: size / 2 }
  return (
    <View style={[styles.avatar, frame]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {src && !failed ? (
        <Image source={{ uri: src }} style={frame} onError={() => setFailed(true)} />
      ) : (
        <UserRound size={size * 0.45} color={colors.gold} strokeWidth={1.4} />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.goldLight,
    backgroundColor: colors.ivorySoft,
  },
})
