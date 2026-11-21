import React from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { CircleCheck } from 'lucide-react-native'
import { CodeField } from '../../../components/ui/CodeField'
import { clock, useCodeCheck, type CodeCheckState } from '../../../lib/useCodeCheck'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'

export type { CodeCheckState } from '../../../lib/useCodeCheck'

interface CodeCheckProps {
  /** What to confirm (a valid email or E.164 number), or null while it isn't valid yet. */
  target: string | null
  /** "email" or "mobile number", for the wording. */
  noun: string
  state: CodeCheckState
  onChange: (state: CodeCheckState) => void
  send: (target: string) => Promise<{ sentTo: string; resendAvailableIn: number }>
  verify: (target: string, code: string) => Promise<{ verificationToken: string }>
}

/** Confirms a new email or number with a 6-digit code before it can be saved. Compact: one line until a code is sent. */
export function CodeCheck({ noun, ...options }: CodeCheckProps) {
  const check = useCodeCheck(options)
  const { target } = options

  if (check.verified) {
    return (
      <View style={styles.verified} accessibilityRole="text">
        <CircleCheck size={16} color={colors.success} strokeWidth={2} />
        <Text style={styles.verifiedText}>{`New ${noun} confirmed`}</Text>
      </View>
    )
  }

  const resendOff = check.cooldown > 0 || check.busy !== null

  return (
    <View style={styles.box}>
      {check.sentTo ? (
        <>
          <Text style={styles.text}>{`Enter the code we sent to ${check.sentTo}.`}</Text>
          <CodeField
            label={`Code sent to your new ${noun}`}
            value={check.code}
            onChange={check.enterCode}
            invalid={Boolean(check.error)}
            disabled={check.busy === 'checking'}
            autoFocus
          />
          <View style={styles.row}>
            {check.busy === 'checking' ? <ActivityIndicator size="small" color={colors.teal} /> : null}
            <Pressable accessibilityRole="button" onPress={check.sendCode} disabled={resendOff} hitSlop={8}>
              <Text style={[styles.link, resendOff && styles.linkOff]}>
                {check.cooldown > 0 ? `Send a new code in ${clock(check.cooldown)}` : 'Send a new code'}
              </Text>
            </Pressable>
          </View>
        </>
      ) : (
        <View style={styles.row}>
          <Text style={[styles.text, styles.flex]}>{`We'll send a code to confirm your new ${noun}.`}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={check.sendCode}
            disabled={!target || resendOff}
            style={[styles.send, (!target || resendOff) && styles.sendOff]}
          >
            {check.busy === 'sending' ? (
              <ActivityIndicator size="small" color={colors.textOnTeal} />
            ) : (
              <Text style={styles.sendText}>{check.cooldown > 0 ? clock(check.cooldown) : 'Send code'}</Text>
            )}
          </Pressable>
        </View>
      )}
      {check.error ? (
        <Text style={styles.error} accessibilityRole="alert">
          {check.error}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  box: {
    gap: space[3],
    padding: space[4],
    borderRadius: radius.md,
    backgroundColor: colors.ivorySoft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  flex: {
    flex: 1,
  },
  text: {
    fontFamily: fonts.sans,
    fontSize: text.sm - 1,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  send: {
    height: 34,
    minWidth: 96,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
  },
  sendOff: {
    backgroundColor: colors.tealDisabled,
  },
  sendText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm - 1,
    color: colors.textOnTeal,
  },
  link: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm - 1,
    color: colors.teal,
  },
  linkOff: {
    color: colors.textMuted,
  },
  error: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.urgent,
  },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingVertical: space[1],
  },
  verifiedText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.success,
  },
})
