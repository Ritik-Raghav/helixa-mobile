import React, { useCallback, useEffect, useState } from 'react'
import { Alert as NativeAlert, Pressable, StyleSheet, Text, View } from 'react-native'
import { Laptop, RotateCcw, Smartphone, TabletSmartphone } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { PasswordStrength } from '../../../components/ui/PasswordStrength'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { ApiError } from '../../../lib/api/client'
import { colors, fonts, space, text } from '../../../theme/tokens'
import { changePassword, endOtherSessions, endSession, getSessions } from '../api/profileApi'
import { FormField, FormGroup } from '../../../components/ui/form'
import { SettingsGroup } from '../components/SettingsGroup'
import { SettingsRow } from '../components/SettingsRow'
import { SubScreen } from '../components/SubScreen'
import { formatDateTime } from '../model/format'
import type { SignedInSession } from '../model/types'

type Sessions = { status: 'loading' } | { status: 'error' } | { status: 'ready'; items: SignedInSession[] }
type PasswordErrors = { current?: string; next?: string; confirm?: string }

const DEVICE_ICONS = { app: TabletSmartphone, phone: Smartphone, computer: Laptop, unknown: Laptop } as const

function passwordProblem(value: string) {
  if (value.length < 10) return 'Use at least 10 characters.'
  if (!/[A-Za-z]/.test(value)) return 'Include at least one letter.'
  if (!/\d/.test(value)) return 'Include at least one number.'
  return null
}

/** G47 security: change the password (which signs out other devices) and see or end signed-in sessions. */
export function SecurityScreen() {
  const [sessions, setSessions] = useState<Sessions>({ status: 'loading' })
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<PasswordErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(async () => {
    setSessions({ status: 'loading' })
    try {
      setSessions({ status: 'ready', items: await getSessions() })
    } catch {
      setSessions({ status: 'error' })
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const submit = async () => {
    setError(null)
    setDone(null)
    const found: PasswordErrors = {}
    if (!current) found.current = 'Please enter your current password.'
    const problem = passwordProblem(next)
    if (problem) found.next = problem
    else if (next === current) found.next = 'Choose a password you have not used here.'
    if (!found.next && confirm !== next) found.confirm = 'Passwords do not match.'
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy('password')
    try {
      setSessions({ status: 'ready', items: await changePassword(current, next) })
      setCurrent('')
      setNext('')
      setConfirm('')
      setDone('Password changed. Other devices have been signed out.')
    } catch (failure) {
      if (failure instanceof ApiError && failure.code === 'PASSWORD_INCORRECT') setErrors({ current: failure.message })
      else if (failure instanceof ApiError && (failure.code === 'PASSWORD_TOO_WEAK' || failure.code === 'PASSWORD_UNCHANGED')) setErrors({ next: failure.message })
      else if (failure instanceof ApiError && failure.status === 429) setError(failure.message)
      else setError("We couldn't change your password. Please try again.")
    } finally {
      setBusy(null)
    }
  }

  const end = (session: SignedInSession) =>
    NativeAlert.alert('Sign out this device?', session.device.label, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          setBusy(session.id)
          try {
            setSessions({ status: 'ready', items: await endSession(session.id) })
          } catch {
            setError("We couldn't sign that device out. Please try again.")
          } finally {
            setBusy(null)
          }
        },
      },
    ])

  const endOthers = () =>
    NativeAlert.alert('Sign out every other device?', 'This phone stays signed in.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out others',
        style: 'destructive',
        onPress: async () => {
          setBusy('others')
          try {
            setSessions({ status: 'ready', items: await endOtherSessions() })
          } catch {
            setError("We couldn't sign the other devices out. Please try again.")
          } finally {
            setBusy(null)
          }
        },
      },
    ])

  const others = sessions.status === 'ready' ? sessions.items.filter((item) => !item.current) : []

  return (
    <SubScreen title="Password and devices">
      <View style={styles.section}>
        <FormGroup
          title="Change password"
          footer="At least 10 characters, with a letter and a number. Other devices are signed out when you change it."
        >
          <FormField label="Current" value={current} onChangeText={setCurrent} error={errors.current} secure autoComplete="current-password" textContentType="password" placeholder="Current password" />
          <FormField label="New" value={next} onChangeText={setNext} error={errors.next} secure autoComplete="new-password" textContentType="newPassword" placeholder="New password" />
          <FormField label="Confirm" value={confirm} onChangeText={setConfirm} error={errors.confirm} secure autoComplete="new-password" textContentType="newPassword" placeholder="Repeat new password" />
        </FormGroup>
        {next ? (
          <View style={styles.strength}>
            <PasswordStrength password={next} />
          </View>
        ) : null}
        {error ? <Alert tone="error">{error}</Alert> : null}
        {done ? <Alert tone="info">{done}</Alert> : null}
        <Button onPress={submit} loading={busy === 'password'}>
          Change password
        </Button>
      </View>

      {sessions.status === 'loading' ? <SkeletonCard label="Loading your devices" /> : null}
      {sessions.status === 'error' ? (
        <View style={styles.section}>
          <Alert tone="error">We couldn't load your signed-in devices.</Alert>
          <Button variant="secondary" onPress={load} iconEnd={<RotateCcw size={15} color={colors.teal} />} style={styles.self}>
            Try again
          </Button>
        </View>
      ) : null}
      {sessions.status === 'ready' ? (
        <SettingsGroup title="Signed in" footer="If you don't recognise a device, sign it out and change your password.">
          {sessions.items.map((item) => (
            <SettingsRow
              key={item.id}
              icon={DEVICE_ICONS[item.device.kind] ?? Laptop}
              label={item.device.label}
              detail={item.current ? 'This device' : `Last active ${formatDateTime(item.lastActiveAt)}`}
              right={
                item.current ? null : (
                  <Pressable accessibilityRole="button" accessibilityLabel={`Sign out ${item.device.label}`} onPress={() => end(item)} disabled={busy !== null} hitSlop={8}>
                    <Text style={styles.signOut}>{busy === item.id ? '…' : 'Sign out'}</Text>
                  </Pressable>
                )
              }
            />
          ))}
          {others.length > 1 ? (
            <SettingsRow label="Sign out all other devices" onPress={endOthers} destructive right={busy === 'others' ? <Text style={styles.hint}>…</Text> : null} />
          ) : null}
        </SettingsGroup>
      ) : null}
    </SubScreen>
  )
}

const styles = StyleSheet.create({
  section: {
    gap: space[3],
  },
  strength: {
    paddingHorizontal: space[4],
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 17,
    color: colors.textMuted,
  },
  self: {
    alignSelf: 'flex-start',
  },
  signOut: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm - 1,
    color: colors.urgent,
  },
})
