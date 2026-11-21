import React, { useRef, useState } from 'react'
import { Alert as NativeAlert, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import {
  Bell,
  CircleAlert,
  DoorOpen,
  ExternalLink,
  FileText,
  Home,
  LifeBuoy,
  LockKeyhole,
  LogOut,
  Mail,
  MessageSquareText,
  RotateCcw,
  Route as RouteIcon,
  Scale,
  ShieldCheck,
  Truck,
  UserRound,
} from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { Switch } from '../../../components/ui/Switch'
import { WEBSITE_URL } from '../../../config/env'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { AppShell } from '../../app/components/AppShell'
import { routeLabel } from '../../app/config/navigation'
import { useSession } from '../../auth/session/SessionContext'
import { saveNotifications } from '../api/profileApi'
import { SettingsGroup } from '../components/SettingsGroup'
import { SettingsRow } from '../components/SettingsRow'
import { formatDate } from '../model/format'
import type { NotificationChannels, Profile, SavedAddress } from '../model/types'
import { loadProfile, setProfile, useProfile } from '../state/profileStore'

const CHANNELS: { key: keyof NotificationChannels; label: string; detail: string; icon: typeof Mail }[] = [
  { key: 'email', label: 'Email', detail: 'Confirmations and reminders', icon: Mail },
  { key: 'sms', label: 'Text messages', detail: 'Appointment and delivery reminders', icon: MessageSquareText },
  { key: 'push', label: 'App notifications', detail: 'Alerts on this phone', icon: Bell },
]

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

const addressSummary = (address: SavedAddress | null) => (address ? `${address.city}, ${address.postcode}` : 'Add')

function openWebsite(path: string) {
  Linking.openURL(`${WEBSITE_URL}${path}`).catch(() => NativeAlert.alert("That page couldn't be opened", 'Please try again.'))
}

function Overview({ profile, navigation }: { profile: Profile; navigation: RootScreenProps<'Profile'>['navigation'] }) {
  const { signOut } = useSession()
  const [error, setError] = useState<string | null>(null)
  // Only the latest save may update the screen when switches are flipped quickly.
  const lastSave = useRef(0)
  const { details, route, requests } = profile
  const routeName = routeLabel(route.current)
  const routePending = route.request?.status === 'requested' || route.request?.status === 'pending_approval'
  const closurePending = requests.closure?.status === 'requested' || requests.closure?.status === 'pending_approval'

  /** Flips at once and saves in the background; on failure the saved choice comes back with a message. */
  const toggle = (key: keyof NotificationChannels, value: boolean) => {
    setError(null)
    const channels = { ...profile.notifications, [key]: value }
    setProfile({ ...profile, notifications: channels })
    const ticket = ++lastSave.current
    saveNotifications(channels)
      .then((saved) => {
        if (ticket === lastSave.current) setProfile(saved)
      })
      .catch(() => {
        if (ticket !== lastSave.current) return
        setError("We couldn't save that change. Please try again.")
        loadProfile()
      })
  }

  const confirmSignOut = () =>
    NativeAlert.alert('Sign out of HELIXA?', 'You will need your email and password to sign in again.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => signOut() },
    ])

  return (
    <>
      <View style={styles.identity}>
        <View style={styles.monogram}>
          <Text style={styles.monogramText}>{initials(details.fullName)}</Text>
        </View>
        <View style={styles.identityText}>
          <Text style={styles.name} numberOfLines={1} accessibilityRole="header">
            {details.fullName}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {details.email}
          </Text>
          <Text style={styles.member}>
            {[routeName, `Member since ${formatDate(details.memberSince)}`].filter(Boolean).join(' · ')}
          </Text>
        </View>
      </View>

      {closurePending ? (
        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('CloseAccount')} style={styles.banner}>
          <CircleAlert size={16} color={colors.pending} strokeWidth={1.9} />
          <Text style={styles.bannerText}>You've asked to close your account. The Concierge Desk will be in touch.</Text>
        </Pressable>
      ) : null}

      <SettingsGroup title="Account">
        <SettingsRow icon={UserRound} label="Personal details" detail="Name, email, mobile and time zone" onPress={() => navigation.navigate('PersonalDetails')} />
        <SettingsRow icon={Home} label="Home address" value={addressSummary(profile.addresses.home)} onPress={() => navigation.navigate('Address', { type: 'home' })} />
        <SettingsRow
          icon={Truck}
          label="Delivery address"
          value={addressSummary(profile.addresses.delivery)}
          onPress={() => navigation.navigate('Address', { type: 'delivery' })}
        />
        <SettingsRow
          icon={RouteIcon}
          label="Your route"
          value={routePending ? 'Change requested' : (routeName ?? 'Not chosen')}
          onPress={() => navigation.navigate('RouteChange')}
        />
      </SettingsGroup>

      <SettingsGroup title="Notifications" footer="Messages never include clinical details, only a note that something is waiting for you in HELIXA.">
        {CHANNELS.map(({ key, label, detail, icon }) => (
          <SettingsRow
            key={key}
            icon={icon}
            label={label}
            detail={detail}
            right={
              <Switch
                value={profile.notifications[key]}
                onValueChange={(value) => toggle(key, value)}
                accessibilityLabel={label}
              />
            }
          />
        ))}
      </SettingsGroup>
      {error ? <Alert tone="error">{error}</Alert> : null}

      <SettingsGroup title="Privacy and security">
        <SettingsRow icon={LockKeyhole} label="Password and devices" detail="Password and signed-in devices" onPress={() => navigation.navigate('Security')} />
        <SettingsRow icon={ShieldCheck} label="Privacy and data" detail="Consents and your data" onPress={() => navigation.navigate('Privacy')} />
      </SettingsGroup>

      <SettingsGroup title="Help and legal">
        <SettingsRow icon={LifeBuoy} label="Help and support" onPress={() => openWebsite('/support')} right={<ExternalLink size={15} color={colors.textMuted} />} />
        <SettingsRow icon={FileText} label="Privacy notice" onPress={() => openWebsite('/privacy')} right={<ExternalLink size={15} color={colors.textMuted} />} />
        <SettingsRow icon={Scale} label="Terms of service" onPress={() => openWebsite('/terms')} right={<ExternalLink size={15} color={colors.textMuted} />} />
      </SettingsGroup>

      <SettingsGroup>
        <SettingsRow icon={LogOut} label="Sign out" onPress={confirmSignOut} right={null} />
        <SettingsRow icon={DoorOpen} label="Close account" onPress={() => navigation.navigate('CloseAccount')} destructive />
      </SettingsGroup>
    </>
  )
}

/** G47: the guest's account, preferences, privacy and security, as grouped settings. */
export function ProfileScreen({ navigation }: RootScreenProps<'Profile'>) {
  const { state, retry, reload } = useProfile()
  const [refreshing, setRefreshing] = useState(false)

  const refresh = async () => {
    setRefreshing(true)
    await reload()
    setRefreshing(false)
  }

  return (
    <AppShell active="profile">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <Text style={styles.title}>Profile</Text>
        {state.status === 'loading' ? <SkeletonCard label="Loading your profile" /> : null}
        {state.status === 'error' ? (
          <View style={styles.stack}>
            <Alert tone="error">{state.message}</Alert>
            <Button variant="secondary" onPress={retry} iconEnd={<RotateCcw size={15} color={colors.teal} />} style={styles.self}>
              Try again
            </Button>
          </View>
        ) : null}
        {state.status === 'ready' ? <Overview profile={state.data} navigation={navigation} /> : null}
      </ScrollView>
    </AppShell>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: space[5],
    paddingHorizontal: space[4],
    paddingTop: space[5],
    paddingBottom: space[10],
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 30,
    lineHeight: 36,
    color: colors.teal,
  },
  stack: {
    gap: space[3],
  },
  self: {
    alignSelf: 'flex-start',
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[4],
    padding: space[4],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  monogram: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: 28,
    backgroundColor: colors.ivorySoft,
  },
  monogramText: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.teal,
  },
  identityText: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.lg,
    color: colors.text,
  },
  email: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    color: colors.textSecondary,
  },
  member: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.goldHover,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[2],
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.pendingBg,
  },
  bannerText: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.sm - 1,
    lineHeight: 18,
    color: colors.pending,
  },
})
