import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { requestClosure, withdrawClosure } from '../api/profileApi'
import { FormField, FormGroup } from '../../../components/ui/form'
import { SubScreen } from '../components/SubScreen'
import { formatDate } from '../model/format'
import { setProfile, useProfile } from '../state/profileStore'

/** G47 account closure (Play and App Store require it in the app). The team completes it; medical records are kept by law (BR-22). */
export function CloseAccountScreen({ navigation }: RootScreenProps<'CloseAccount'>) {
  const { state } = useProfile()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const request = state.status === 'ready' ? state.data.requests.closure : null
  const pending = request?.status === 'requested' || request?.status === 'pending_approval'
  const ready = password.length > 0 && confirmation.trim().toUpperCase() === 'CLOSE'

  const submit = async () => {
    if (!ready) return
    setBusy(true)
    setError(null)
    setPasswordError(null)
    try {
      setProfile(await requestClosure(password))
      setPassword('')
      setConfirmation('')
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 'PASSWORD_INCORRECT') setPasswordError(failure.message)
      else if (failure instanceof ApiError && (failure.status === 409 || failure.status === 429)) setError(failure.message)
      else setError("We couldn't send your request. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const withdraw = async () => {
    setBusy(true)
    setError(null)
    try {
      setProfile(await withdrawClosure())
    } catch {
      setError("We couldn't withdraw the request. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <SubScreen title="Close account">
      <Text style={styles.text}>
        Closing your account ends your membership and stops all services, notifications and ring syncing. By law, HELIXA must keep
        your medical records, such as results, consultation notes and prescriptions, for the required retention period, even after
        closure. They are kept securely and used only where the law requires.
      </Text>

      {error ? <Alert tone="error">{error}</Alert> : null}

      {pending && request ? (
        <View style={styles.pending}>
          <Text style={styles.pendingTitle}>Closure requested</Text>
          <Text style={styles.text}>
            {`Requested ${formatDate(request.requestedAt)}. The Concierge Desk will contact you to settle anything outstanding before the account is closed. You can keep using HELIXA until then.`}
          </Text>
          {request.status === 'requested' ? (
            <Pressable accessibilityRole="button" onPress={withdraw} disabled={busy} hitSlop={8}>
              <Text style={styles.link}>{busy ? 'Withdrawing…' : "I've changed my mind: keep my account"}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <View style={styles.stack}>
          <FormGroup
            title="Request to close your account"
            footer="The team will confirm the closure with you. Anything already paid for, booked or on its way will be settled first."
          >
            <FormField
              label="Password"
              value={password}
              onChangeText={(value) => {
                setPassword(value)
                setPasswordError(null)
              }}
              error={passwordError}
              secure
              autoComplete="current-password"
              textContentType="password"
              placeholder="Your password"
            />
            <FormField
              label="Confirm"
              value={confirmation}
              onChangeText={setConfirmation}
              autoCapitalize="characters"
              autoCorrect={false}
              placeholder='Type "CLOSE"'
            />
          </FormGroup>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !ready || busy }}
            onPress={submit}
            disabled={!ready || busy}
            style={[styles.danger, (!ready || busy) && styles.dangerOff]}
          >
            <Text style={styles.dangerText}>{busy ? 'Sending…' : 'Request account closure'}</Text>
          </Pressable>
        </View>
      )}

      <Button variant="secondary" onPress={() => navigation.goBack()}>
        Keep my account
      </Button>
    </SubScreen>
  )
}

const styles = StyleSheet.create({
  text: {
    fontFamily: fonts.sans,
    fontSize: text.sm - 1,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  stack: {
    gap: space[4],
  },
  danger: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.urgent,
  },
  dangerOff: {
    opacity: 0.4,
  },
  dangerText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.surface,
  },
  pending: {
    gap: space[2],
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.pendingBg,
  },
  pendingTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
  link: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
    textDecorationLine: 'underline',
  },
})
