import React, { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { CheckCheck, Inbox as InboxIcon, BellOff, RotateCcw, SquarePen } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { FadeIn } from '../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { AppShell } from '../../app/components/AppShell'
import { getInbox } from '../api/messagesApi'
import { acknowledge, getNotifications, markAllRead, markRead } from '../api/notificationsApi'
import { NotificationRow } from '../components/NotificationRow'
import { SecureNotice } from '../components/SecureNotice'
import { ThreadRow } from '../components/ThreadRow'
import { usePolling } from '../hooks/usePolling'
import { openDeepLink } from '../model/deepLinks'
import { notificationGroup, type NotificationGroup } from '../model/format'
import type { AppNotification, Inbox, NotificationList } from '../model/types'
import { refreshUnread, useUnread } from '../state/unread'

type Tab = 'conversations' | 'notifications'
type Load<T> = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T }

const INBOX_POLL_MS = 30_000
const GROUPS: NotificationGroup[] = ['Today', 'This week', 'Earlier']

const offline = (failure: unknown) => failure instanceof ApiError && failure.kind !== 'http'

type Navigation = RootScreenProps<'Messages'>['navigation']

/** Loads once, again on focus, on returning to the app and every `pollMs`; a failed background check keeps what is shown. */
function useLoad<T>(load: () => Promise<T>, failure: string, navigation: Navigation, pollMs: number | null) {
  const [state, setState] = useState<Load<T>>({ status: 'loading' })
  const run = useCallback(async () => {
    try {
      setState({ status: 'ready', data: await load() })
    } catch (error) {
      setState((current) =>
        current.status === 'ready' ? current : { status: 'error', message: offline(error) ? "We couldn't reach HELIXA. Please check your connection." : failure },
      )
    }
    // `load` and `failure` are fixed for each tab.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    run()
  }, [run])
  useEffect(() => navigation.addListener('focus', () => run()), [navigation, run])
  usePolling(run, pollMs)
  return { state, setState, reload: run }
}

function Failure({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.stack}>
      <Alert tone="error">{message}</Alert>
      <Button variant="secondary" onPress={onRetry} iconEnd={<RotateCcw size={15} color={colors.teal} />} style={styles.self}>
        Try again
      </Button>
    </View>
  )
}

function Empty({ icon, title, text: body, children }: { icon: ReactNode; title: string; text: string; children?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>{icon}</View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyText}>{body}</Text>
      {children}
    </View>
  )
}

interface TabProps {
  header: ReactNode
  navigation: Navigation
}

function Conversations({ header, navigation }: TabProps) {
  const { state, reload } = useLoad<Inbox>(getInbox, "We couldn't load your messages.", navigation, INBOX_POLL_MS)
  const [refreshing, setRefreshing] = useState(false)

  const refresh = async () => {
    setRefreshing(true)
    await Promise.all([reload(), refreshUnread()])
    setRefreshing(false)
  }

  const open = (threadId: string) => navigation.navigate('Conversation', { threadId })
  const write = () => navigation.navigate('NewMessage')

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
    >
      {header}
      {state.status === 'loading' ? <SkeletonCard label="Loading your messages" /> : null}
      {state.status === 'error' ? <Failure message={state.message} onRetry={reload} /> : null}
      {state.status === 'ready' ? (
        <>
          {state.data.threads.length ? (
            <FadeIn style={[styles.card, styles.list]}>
              {state.data.threads.map((thread, index) => (
                <ThreadRow key={thread.id} thread={thread} first={index === 0} onOpen={open} />
              ))}
            </FadeIn>
          ) : (
            <Empty
              icon={<InboxIcon size={20} color={colors.teal} strokeWidth={1.6} />}
              title="No conversations yet"
              text="Write to your doctor, Ayurvedic practitioner or the HELIXA team. Conversations are kept here."
            >
              <Pressable accessibilityRole="button" onPress={write} style={({ pressed }) => [styles.emptyAction, pressed && styles.pressed]}>
                <SquarePen size={15} color={colors.textOnTeal} strokeWidth={1.9} />
                <Text style={styles.emptyActionText}>New message</Text>
              </Pressable>
            </Empty>
          )}
          <View style={styles.footer}>
            <SecureNotice />
          </View>
        </>
      ) : null}
    </ScrollView>
  )
}

function Notifications({ header, navigation }: TabProps) {
  const { state, setState, reload } = useLoad<NotificationList>(getNotifications, "We couldn't load your notifications.", navigation, null)
  const [refreshing, setRefreshing] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const replace = (updated: AppNotification) =>
    setState((current) => {
      if (current.status !== 'ready') return current
      const notifications = current.data.notifications.map((item) => (item.id === updated.id ? updated : item))
      return { status: 'ready', data: { notifications, unread: notifications.filter((item) => !item.readAt).length } }
    })

  const refresh = async () => {
    setRefreshing(true)
    await Promise.all([reload(), refreshUnread()])
    setRefreshing(false)
  }

  const open = (item: AppNotification) => {
    if (!item.readAt && !item.requiresAck) {
      markRead(item.id)
        .then((updated) => {
          replace(updated)
          refreshUnread()
        })
        .catch(() => undefined)
    }
    openDeepLink(navigation, item.deepLink)
  }

  const confirm = async (item: AppNotification) => {
    setBusy(item.id)
    setError(null)
    try {
      replace(await acknowledge(item.id))
      refreshUnread()
    } catch {
      setError("We couldn't save that. Please try again.")
    } finally {
      setBusy(null)
    }
  }

  const readAll = async () => {
    setBusy('all')
    setError(null)
    try {
      setState({ status: 'ready', data: await markAllRead() })
      refreshUnread()
    } catch {
      setError("We couldn't mark them as read. Please try again.")
    } finally {
      setBusy(null)
    }
  }

  const items = state.status === 'ready' ? state.data.notifications : []
  const unreadToClear = items.some((item) => !item.readAt && !item.requiresAck)

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
    >
      {header}
      {state.status === 'loading' ? <SkeletonCard label="Loading your notifications" /> : null}
      {state.status === 'error' ? <Failure message={state.message} onRetry={reload} /> : null}
      {error ? <Alert tone="error">{error}</Alert> : null}
      {state.status === 'ready' ? (
        items.length ? (
          <>
            {unreadToClear ? (
              <Pressable accessibilityRole="button" onPress={readAll} disabled={busy === 'all'} hitSlop={6} style={styles.readAll}>
                <CheckCheck size={15} color={colors.teal} />
                <Text style={styles.readAllText}>{busy === 'all' ? 'Marking as read…' : 'Mark all as read'}</Text>
              </Pressable>
            ) : null}
            {GROUPS.map((group) => {
              const inGroup = items.filter((item) => notificationGroup(item.createdAt) === group)
              if (!inGroup.length) return null
              return (
                <FadeIn key={group} style={styles.stack}>
                  <Text style={styles.groupTitle}>{group}</Text>
                  <View style={[styles.card, styles.list]}>
                    {inGroup.map((item, index) => (
                      <NotificationRow
                        key={item.id}
                        item={item}
                        first={index === 0}
                        onOpen={open}
                        onAcknowledge={confirm}
                        acknowledging={busy === item.id}
                      />
                    ))}
                  </View>
                </FadeIn>
              )
            })}
          </>
        ) : (
          <Empty
            icon={<BellOff size={20} color={colors.teal} strokeWidth={1.6} />}
            title="You're all caught up"
            text="Updates about your orders, results and appointments will appear here."
          />
        )
      ) : null}
    </ScrollView>
  )
}

/** G46: conversations with the HELIXA team, and notifications, in two tabs. */
export function MessagesScreen({ navigation, route }: RootScreenProps<'Messages'>) {
  const requested = route.params?.tab
  const [tab, setTab] = useState<Tab>(requested ?? 'conversations')
  const unread = useUnread()

  // Opening Messages from the bell (or a link) while it is already open switches the tab.
  useEffect(() => {
    if (requested) setTab(requested)
  }, [requested])

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'conversations', label: 'Conversations', count: unread.messages },
    { key: 'notifications', label: 'Notifications', count: unread.notifications },
  ]

  const header = (
    <>
      <FadeIn style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Messages
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="New message"
          onPress={() => navigation.navigate('NewMessage')}
          hitSlop={6}
          style={({ pressed }) => [styles.compose, pressed && styles.pressed]}
        >
          <SquarePen size={18} color={colors.textOnTeal} strokeWidth={1.9} />
        </Pressable>
      </FadeIn>
      <View style={styles.tabs} accessibilityRole="tablist">
        {tabs.map((item) => {
          const selected = item.key === tab
          return (
            <Pressable
              key={item.key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={`${item.label}${item.count ? `, ${item.count} unread` : ''}`}
              onPress={() => setTab(item.key)}
              style={[styles.tab, selected && styles.tabSelected]}
            >
              <Text style={[styles.tabText, selected && styles.tabTextSelected]}>{item.label}</Text>
              {item.count ? (
                <View style={[styles.count, selected && styles.countSelected]}>
                  <Text style={[styles.countText, selected && styles.countTextSelected]}>{item.count > 99 ? '99+' : item.count}</Text>
                </View>
              ) : null}
            </Pressable>
          )
        })}
      </View>
    </>
  )

  return (
    <AppShell active="messages">
      {tab === 'conversations' ? (
        <Conversations header={header} navigation={navigation} />
      ) : (
        <Notifications header={header} navigation={navigation} />
      )}
    </AppShell>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: space[4],
    paddingHorizontal: space[4],
    paddingTop: space[5],
    paddingBottom: space[10],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 30,
    lineHeight: 36,
    color: colors.teal,
  },
  compose: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: colors.teal,
  },
  pressed: {
    opacity: 0.75,
  },
  stack: {
    gap: space[2],
  },
  self: {
    alignSelf: 'flex-start',
  },
  tabs: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.ivoryDeep,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1] + 2,
    height: 34,
    borderRadius: radius.pill,
  },
  tabSelected: {
    backgroundColor: colors.surface,
    shadowColor: colors.teal,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  tabText: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm - 1,
    color: colors.textSecondary,
  },
  tabTextSelected: {
    fontFamily: fonts.sansSemiBold,
    color: colors.teal,
  },
  count: {
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderRadius: 9,
    backgroundColor: colors.gold,
  },
  countSelected: {
    backgroundColor: colors.teal,
  },
  countText: {
    fontFamily: fonts.sansBold,
    fontSize: 10,
    color: colors.surface,
  },
  countTextSelected: {
    color: colors.textOnTeal,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  list: {
    overflow: 'hidden',
  },
  empty: {
    alignItems: 'center',
    gap: space[1] + 2,
    paddingVertical: space[8],
    paddingHorizontal: space[6],
  },
  emptyIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space[1],
    borderRadius: 22,
    backgroundColor: colors.neutralBg,
  },
  emptyTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
  emptyText: {
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: text.sm - 1,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  emptyAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    height: 38,
    marginTop: space[3],
    paddingHorizontal: space[4],
    borderRadius: radius.pill,
    backgroundColor: colors.teal,
  },
  emptyActionText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.textOnTeal,
  },
  footer: {
    paddingHorizontal: space[1],
  },
  groupTitle: {
    marginLeft: space[1],
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  readAll: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: space[1],
    minHeight: 32,
  },
  readAllText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm - 1,
    color: colors.teal,
  },
})
