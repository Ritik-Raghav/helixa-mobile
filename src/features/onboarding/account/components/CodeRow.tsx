import React from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { formStyles } from '../../../../components/ui/form'
import { clock, CODE_LENGTH, type CodeCheck } from '../../../../lib/useCodeCheck'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'

interface CodeRowProps {
  check: CodeCheck
  /** Whether there is a valid address or number to send to yet. */
  ready: boolean
  /** One line before a code is sent, e.g. "Confirm your email with a code". */
  prompt: string
  /** Accessible name for the code box, e.g. "Email code". */
  codeLabel: string
  /** Lets Android offer the code from the SMS. */
  smsAutofill?: boolean
}

/** A form-group row under an email or mobile field: "Send code", then the code itself, with resend. */
export function CodeRow({ check, ready, prompt, codeLabel, smsAutofill = false }: CodeRowProps) {
  const waiting = check.cooldown > 0 || check.busy !== null

  if (!check.sentTo) {
    const off = !ready || waiting
    return (
      <View>
        <View style={formStyles.row}>
          <Text style={styles.prompt}>{prompt}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send code"
            accessibilityState={{ disabled: off, busy: check.busy === 'sending' }}
            onPress={check.sendCode}
            disabled={off}
            style={({ pressed }) => [styles.send, off && styles.sendOff, pressed && styles.sendPressed]}
          >
            {check.busy === 'sending' ? (
              <ActivityIndicator size="small" color={colors.textOnTeal} />
            ) : (
              <Text style={styles.sendText}>{check.cooldown > 0 ? clock(check.cooldown) : 'Send code'}</Text>
            )}
          </Pressable>
        </View>
        {check.error ? (
          <Text style={styles.sendError} accessibilityRole="alert">
            {check.error}
          </Text>
        ) : null}
      </View>
    )
  }

  return (
    <View>
      <View style={formStyles.row}>
        <Text style={[formStyles.label, check.error ? formStyles.labelError : null]}>Code</Text>
        <TextInput
          accessibilityLabel={codeLabel}
          value={check.code}
          onChangeText={check.enterCode}
          keyboardType="number-pad"
          maxLength={CODE_LENGTH}
          autoComplete={smsAutofill ? 'sms-otp' : 'one-time-code'}
          textContentType="oneTimeCode"
          placeholder="6-digit code"
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.gold}
          cursorColor={colors.teal}
          autoFocus
          style={[formStyles.input, check.code ? styles.code : null]}
        />
        {check.busy === 'checking' ? (
          <ActivityIndicator size="small" color={colors.teal} />
        ) : (
          <Pressable accessibilityRole="button" onPress={check.sendCode} disabled={waiting} hitSlop={10}>
            <Text style={[styles.resend, waiting && styles.resendOff]}>{check.cooldown > 0 ? clock(check.cooldown) : 'Resend'}</Text>
          </Pressable>
        )}
      </View>
      <Text
        style={[formStyles.note, check.error ? formStyles.error : null]}
        accessibilityRole={check.error ? 'alert' : 'text'}
        accessibilityLiveRegion="polite"
      >
        {check.error ?? `Sent to ${check.sentTo}`}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  prompt: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm - 1,
    color: colors.textSecondary,
  },
  send: {
    height: 32,
    minWidth: 92,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
  },
  sendOff: {
    backgroundColor: colors.tealDisabled,
  },
  sendPressed: {
    backgroundColor: colors.tealPressed,
  },
  sendText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm - 1,
    color: colors.textOnTeal,
  },
  sendError: {
    paddingHorizontal: space[4],
    paddingBottom: space[3],
    marginTop: -space[1],
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 16,
    color: colors.urgent,
  },
  code: {
    fontFamily: fonts.sansSemiBold,
    letterSpacing: 4,
  },
  resend: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm - 1,
    color: colors.teal,
  },
  resendOff: {
    color: colors.textMuted,
  },
})
