import React, { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CalendarDays, Clock, Globe, Mail, MessageSquare, Phone, RotateCcw, UserRound } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, space, text } from '../../../theme/tokens'
import { useSession } from '../../auth/session/SessionContext'
import { updateContact } from '../api/profileApi'
import { SettingsGroup } from '../components/SettingsGroup'
import { SettingsRow } from '../components/SettingsRow'
import { SubScreen } from '../components/SubScreen'
import { countryName, formatCalendarDate, formatPhone, phoneTimeZone, timezoneLabel } from '../model/format'
import { setProfile, useProfile } from '../state/profileStore'

/** G47 personal details: identity (changed by the Concierge Desk), contact details and time zone. */
export function PersonalDetailsScreen({ navigation }: RootScreenProps<'PersonalDetails'>) {
  const { state, retry } = useProfile()
  const { session, applyProgress } = useSession()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const here = phoneTimeZone()

  const useThisZone = async () => {
    setSaving(true)
    setError(null)
    try {
      const result = await updateContact({ timezone: here })
      setProfile(result.profile)
      if (session.status === 'signed-in') applyProgress({ user: result.user, onboarding: session.onboarding })
    } catch {
      setError("We couldn't change your time zone. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <SubScreen title="Personal details">
      {state.status === 'loading' ? <SkeletonCard label="Loading your details" /> : null}
      {state.status === 'error' ? (
        <View style={styles.stack}>
          <Alert tone="error">{state.message}</Alert>
          <Button variant="secondary" onPress={retry} iconEnd={<RotateCcw size={15} color={colors.teal} />} style={styles.self}>
            Try again
          </Button>
        </View>
      ) : null}
      {state.status === 'ready' ? (
        <>
          <SettingsGroup title="Contact" footer="Changing your email needs your password. A new email or mobile number is confirmed with a code.">
            <SettingsRow icon={Mail} label="Email" detail={state.data.details.email} onPress={() => navigation.navigate('EditContact', { field: 'email' })} />
            <SettingsRow
              icon={Phone}
              label="Mobile"
              detail={formatPhone(state.data.details.phone)}
              onPress={() => navigation.navigate('EditContact', { field: 'phone' })}
            />
          </SettingsGroup>

          <SettingsGroup
            title="Time zone"
            footer="Appointment times in emails and reminders use this time zone. The app always shows times where your phone is."
          >
            <SettingsRow icon={Clock} label="Time zone" value={timezoneLabel(state.data.details.timezone)} />
            {state.data.details.timezone !== here ? (
              <SettingsRow
                icon={Globe}
                label="Use this phone's time zone"
                detail={here}
                onPress={useThisZone}
                right={saving ? <Text style={styles.saving}>Saving…</Text> : null}
              />
            ) : null}
          </SettingsGroup>
          {error ? <Alert tone="error">{error}</Alert> : null}

          <SettingsGroup title="Identity" footer="These come from your registration. To correct them, message the Concierge Desk.">
            <SettingsRow icon={UserRound} label="Full name" value={state.data.details.fullName} />
            <SettingsRow icon={CalendarDays} label="Date of birth" value={formatCalendarDate(state.data.details.dateOfBirth)} />
            <SettingsRow icon={Globe} label="Country" value={countryName(state.data.details.countryCode)} />
            <SettingsRow icon={MessageSquare} label="Message the Concierge Desk" onPress={() => navigation.navigate('NewMessage', { topic: 'GENERAL' })} />
          </SettingsGroup>
        </>
      ) : null}
    </SubScreen>
  )
}

const styles = StyleSheet.create({
  stack: {
    gap: space[3],
  },
  self: {
    alignSelf: 'flex-start',
  },
  saving: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
})
