import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ShieldCheck } from 'lucide-react-native'
import { colors, fonts, space, text } from '../../../theme/tokens'
import { REPLY_TIME } from '../model/visuals'

/** G46 rule: reply time and "not for emergencies", wherever messages are written. */
export function SecureNotice() {
  return (
    <View style={styles.notice}>
      <ShieldCheck size={13} color={colors.gold} strokeWidth={1.9} />
      <Text style={styles.text}>
        Secure messages are for non-urgent questions. {REPLY_TIME} <Text style={styles.strong}>Not for emergencies:</Text> in an
        emergency, call your local emergency number.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[2],
  },
  text: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.xxs,
    lineHeight: 16,
    color: colors.textMuted,
  },
  strong: {
    fontFamily: fonts.sansSemiBold,
    color: colors.textSecondary,
  },
})
