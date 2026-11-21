import React, { useState, type ReactNode } from 'react'
import { Alert as NativeAlert, Linking, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native'
import { useNavigation, type NavigationProp } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Bell, ChevronRight, ExternalLink, LifeBuoy, LogOut, Menu, MessageSquare, UserRound } from 'lucide-react-native'
import { Emblem } from '../../../components/brand/Emblem'
import { Wordmark } from '../../../components/brand/Wordmark'
import { BottomSheet } from '../../../components/ui/BottomSheet'
import { WEBSITE_URL } from '../../../config/env'
import type { RootStackParamList } from '../../../navigation/types'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { useSession } from '../../auth/session/SessionContext'
import { useUnread } from '../../messages/state/unread'
import { SettingsGroup } from '../../profile/components/SettingsGroup'
import { SettingsRow } from '../../profile/components/SettingsRow'
import { isBuilt, PRIMARY_NAV, routeLabel, SECONDARY_NAV, SECTION_SCREENS, type SectionKey } from '../config/navigation'

export const BOTTOM_NAV_HEIGHT = 64

function useGoTo() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()
  return (key: SectionKey) => (isBuilt(key) ? navigation.navigate(SECTION_SCREENS[key]) : navigation.navigate('Section', { key }))
}

function Count({ value }: { value: number }) {
  return (
    <View style={styles.count}>
      <Text style={styles.countText}>{value > 99 ? '99+' : value}</Text>
    </View>
  )
}

/** Lock-up and the guest's initials, which open their account. */
function TopBar() {
  const insets = useSafeAreaInsets()
  const { session, signOut } = useSession()
  const [open, setOpen] = useState(false)
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()
  const unread = useUnread()
  if (session.status !== 'signed-in') return null
  const { fullName, email, route } = session.user
  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  // Close the sheet first, so the next screen opens without it sliding over.
  const go = (action: () => void) => {
    setOpen(false)
    action()
  }

  const confirmSignOut = () =>
    NativeAlert.alert('Sign out of HELIXA?', 'You will need your email and password to sign in again.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => {
          setOpen(false)
          signOut()
        },
      },
    ])

  return (
    <View style={[styles.top, { paddingTop: insets.top + space[3] }]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.lockup}>
        <Emblem />
        <Wordmark />
      </View>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={unread.notifications ? `Notifications, ${unread.notifications} unread` : 'Notifications'}
          onPress={() => navigation.navigate('Messages', { tab: 'notifications' })}
          hitSlop={8}
          style={styles.bell}
        >
          <Bell size={20} color={colors.teal} strokeWidth={1.7} />
          {unread.notifications ? (
            <View style={styles.bellCount}>
              <Text style={styles.bellCountText}>{unread.notifications > 9 ? '9+' : unread.notifications}</Text>
            </View>
          ) : null}
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Your account" onPress={() => setOpen(true)} hitSlop={8} style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </Pressable>
      </View>
      <BottomSheet visible={open} title="Your account" onClose={() => setOpen(false)} hideTitle>
        <View style={styles.account}>
          <View style={styles.identity}>
            <View style={styles.monogram}>
              <Text style={styles.monogramText}>{initials}</Text>
            </View>
            <View style={styles.identityText}>
              <Text style={styles.name} numberOfLines={1}>
                {fullName}
              </Text>
              <Text style={styles.email} numberOfLines={1}>
                {email}
              </Text>
              {routeLabel(route) ? <Text style={styles.route}>{routeLabel(route)}</Text> : null}
            </View>
          </View>

          <SettingsGroup>
            <SettingsRow icon={UserRound} label="Profile and settings" onPress={() => go(() => navigation.navigate('Profile'))} />
            <SettingsRow
              icon={MessageSquare}
              label="Messages"
              right={unread.messages ? <Count value={unread.messages} /> : undefined}
              onPress={() => go(() => navigation.navigate('Messages', { tab: 'conversations' }))}
            />
            <SettingsRow
              icon={Bell}
              label="Notifications"
              right={unread.notifications ? <Count value={unread.notifications} /> : undefined}
              onPress={() => go(() => navigation.navigate('Messages', { tab: 'notifications' }))}
            />
            <SettingsRow
              icon={LifeBuoy}
              label="Help and support"
              onPress={() => go(() => Linking.openURL(`${WEBSITE_URL}/support`).catch(() => undefined))}
              right={<ExternalLink size={15} color={colors.textMuted} />}
            />
          </SettingsGroup>

          <SettingsGroup>
            <SettingsRow icon={LogOut} label="Sign out" onPress={confirmSignOut} right={null} />
          </SettingsGroup>
        </View>
      </BottomSheet>
    </View>
  )
}

/** Home, Schedule, Results, Programmes and More, as on the website's phone layout. */
function BottomNav({ active }: { active: SectionKey }) {
  const insets = useSafeAreaInsets()
  const goTo = useGoTo()
  const [more, setMore] = useState(false)
  const moreActive = SECONDARY_NAV.some((item) => item.key === active)
  const unread = useUnread()

  return (
    <View style={[styles.bottom, { paddingBottom: insets.bottom + space[1] }]}>
      {PRIMARY_NAV.map(({ key, label, icon: Icon }) => {
        const selected = key === active
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={label}
            onPress={() => !selected && goTo(key)}
            style={styles.tab}
          >
            <View style={[styles.tabIcon, selected && styles.tabIconActive]}>
              <Icon size={20} color={selected ? colors.teal : colors.textMuted} strokeWidth={selected ? 2 : 1.6} />
            </View>
            <Text style={[styles.tabLabel, selected && styles.tabLabelActive]}>{label}</Text>
          </Pressable>
        )
      })}
      <Pressable accessibilityRole="tab" accessibilityState={{ selected: moreActive }} accessibilityLabel="More" onPress={() => setMore(true)} style={styles.tab}>
        <View style={[styles.tabIcon, moreActive && styles.tabIconActive]}>
          <Menu size={20} color={moreActive ? colors.teal : colors.textMuted} strokeWidth={moreActive ? 2 : 1.6} />
          {unread.messages ? <View style={styles.moreDot} accessibilityElementsHidden /> : null}
        </View>
        <Text style={[styles.tabLabel, moreActive && styles.tabLabelActive]}>More</Text>
      </Pressable>

      <BottomSheet visible={more} title="More" onClose={() => setMore(false)}>
        <View style={styles.moreList}>
          {SECONDARY_NAV.map(({ key, label, icon: Icon }) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              onPress={() => {
                setMore(false)
                goTo(key)
              }}
              style={({ pressed }) => [styles.moreRow, key === active && styles.moreRowActive, pressed && styles.pressed]}
            >
              <View style={styles.moreIcon}>
                <Icon size={18} color={colors.teal} strokeWidth={1.6} />
              </View>
              <Text style={styles.moreLabel}>{label}</Text>
              {key === 'messages' && unread.messages ? (
                <View style={styles.moreCount}>
                  <Text style={styles.moreCountText}>{unread.messages > 99 ? '99+' : unread.messages}</Text>
                </View>
              ) : null}
              <ChevronRight size={16} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>
      </BottomSheet>
    </View>
  )
}

/** The signed-in frame: top bar, the section's content and the bottom navigation. */
export function AppShell({ active, children }: { active: SectionKey; children: ReactNode }) {
  return (
    <View style={styles.screen}>
      <TopBar />
      <View style={styles.body}>{children}</View>
      <BottomNav active={active} />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space[5],
    paddingBottom: space[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.ivory,
  },
  lockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  bell: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellCount: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: colors.ivory,
    borderRadius: 9,
    backgroundColor: colors.gold,
  },
  bellCountText: {
    fontFamily: fonts.sansBold,
    fontSize: 10,
    color: colors.surface,
  },
  moreDot: {
    position: 'absolute',
    top: 4,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gold,
  },
  moreCount: {
    minWidth: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: colors.teal,
  },
  moreCountText: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    color: colors.textOnTeal,
  },
  avatar: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  avatarText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    letterSpacing: 0.5,
    color: colors.teal,
  },
  account: {
    gap: space[4],
    paddingHorizontal: space[4],
    paddingTop: space[4],
    paddingBottom: space[2],
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3] + 2,
    paddingHorizontal: space[1],
  },
  monogram: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: 26,
    backgroundColor: colors.surface,
  },
  monogramText: {
    fontFamily: fonts.serif,
    fontSize: 21,
    color: colors.teal,
  },
  identityText: {
    flex: 1,
    gap: 1,
  },
  name: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.lg,
    color: colors.text,
  },
  email: {
    fontFamily: fonts.sans,
    fontSize: text.sm - 1,
    color: colors.textSecondary,
  },
  route: {
    marginTop: 2,
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.goldHover,
  },
  count: {
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: colors.teal,
  },
  countText: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
    color: colors.textOnTeal,
  },
  pressed: {
    opacity: 0.7,
  },
  body: {
    flex: 1,
  },
  bottom: {
    flexDirection: 'row',
    paddingTop: space[2],
    paddingHorizontal: space[2],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.ivorySoft,
    shadowColor: colors.teal,
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -6 },
    elevation: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    minHeight: BOTTOM_NAV_HEIGHT - space[2],
  },
  tabIcon: {
    width: 52,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
  },
  tabIconActive: {
    backgroundColor: colors.neutralBg,
  },
  tabLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.textMuted,
  },
  tabLabelActive: {
    fontFamily: fonts.sansSemiBold,
    color: colors.teal,
  },
  moreList: {
    gap: space[1],
    paddingHorizontal: space[3],
    paddingTop: space[3],
    paddingBottom: space[2],
  },
  moreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 56,
    paddingHorizontal: space[3],
    borderRadius: radius.md,
  },
  moreRowActive: {
    backgroundColor: colors.tealTint,
  },
  moreIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: colors.neutralBg,
  },
  moreLabel: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
})
