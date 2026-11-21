import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { CalendarDays, ChevronLeft, ChevronRight, RefreshCw, RotateCcw } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { FadeIn } from '../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { type } from '../../../theme/typography'
import { AppShell } from '../../app/components/AppShell'
import { useSession } from '../../auth/session/SessionContext'
import { getSchedule } from '../api/scheduleApi'
import { CategoryFilters } from '../components/CategoryFilters'
import { DayStrip } from '../components/DayStrip'
import { EventCard } from '../components/EventCard'
import { groupsFor } from '../model/categories'
import { addDays, AGENDA_DAYS, dayHeading, monthLabel, rangeLabel, startOfDay, startOfWeek } from '../model/dates'
import type { Schedule, ScheduleGroup, ScheduleItem, ScheduleView } from '../model/types'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: Schedule; key: string }

const describeError = (failure: unknown) =>
  failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load your schedule."

/** Agenda: four weeks from the anchor. Day: the anchor's Monday-to-Sunday week, so the strip can mark busy days. */
const rangeOf = (view: ScheduleView, anchor: Date) =>
  view === 'agenda' ? { start: anchor, end: addDays(anchor, AGENDA_DAYS) } : { start: startOfWeek(anchor), end: addDays(startOfWeek(anchor), 7) }

function ViewToggle({ value, onChange }: { value: ScheduleView; onChange: (view: ScheduleView) => void }) {
  return (
    <View style={styles.toggle} accessibilityRole="tablist">
      {(['agenda', 'day'] as const).map((view) => {
        const active = view === value
        return (
          <Pressable
            key={view}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(view)}
            style={[styles.toggleItem, active && styles.toggleActive]}
          >
            <Text style={[styles.toggleText, active && styles.toggleTextActive]}>{view === 'agenda' ? 'Agenda' : 'Day'}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function DayGroup({ day, items, now, onOpen }: { day: Date; items: ScheduleItem[]; now: number; onOpen: (id: string) => void }) {
  return (
    <View style={styles.dayGroup}>
      <View style={styles.dayHead}>
        <Text style={styles.dayTitle} accessibilityRole="header">
          {dayHeading(day)}
        </Text>
      </View>
      {items.map((item) => (
        <EventCard key={item.id} item={item} now={now} onOpen={() => onOpen(item.id)} />
      ))}
    </View>
  )
}

/** G37: everything planned for the guest, in the phone's own time zone. Pull down to refresh. */
export function ScheduleScreen({ navigation }: RootScreenProps<'Schedule'>) {
  const { session } = useSession()
  const route = session.status === 'signed-in' ? session.user.route : null
  const groups = useMemo(() => groupsFor(route), [route])
  const [view, setView] = useState<ScheduleView>('agenda')
  const [anchor, setAnchor] = useState(() => startOfDay(new Date()))
  const [hidden, setHidden] = useState<Set<ScheduleGroup>>(new Set())
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const { start, end } = rangeOf(view, anchor)
  const key = `${start.getTime()}-${end.getTime()}`
  const latest = useRef(key)

  const load = useCallback(async () => {
    latest.current = key
    try {
      const data = await getSchedule(start, end)
      if (latest.current === key) setState({ status: 'ready', data, key })
      setNow(Date.now())
    } catch (failure) {
      if (latest.current !== key) return
      setState((current) => (current.status === 'ready' ? current : { status: 'error', message: describeError(failure) }))
    }
    // `start`/`end` follow `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    load()
  }, [load])

  // Coming back from an appointment (e.g. after "Got it" on a change) shows the latest state.
  useEffect(() => navigation.addListener('focus', () => load()), [navigation, load])

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const items = useMemo(
    () => (state.status === 'ready' ? state.data.items.filter((item) => !hidden.has(item.group)) : []),
    [state, hidden],
  )
  const busy = useMemo(() => new Set(items.map((item) => startOfDay(new Date(item.startsAt)).getTime())), [items])
  const byDay = useMemo(() => {
    const days = new Map<number, ScheduleItem[]>()
    for (const item of items) {
      const day = startOfDay(new Date(item.startsAt)).getTime()
      days.set(day, [...(days.get(day) ?? []), item])
    }
    return [...days.entries()].sort(([a], [b]) => a - b)
  }, [items])
  const dayItems = view === 'day' ? (byDay.find(([day]) => day === anchor.getTime())?.[1] ?? []) : []
  const stale = state.status === 'ready' && state.key !== key

  const step = (direction: 1 | -1) => setAnchor((current) => addDays(current, (view === 'agenda' ? AGENDA_DAYS : 7) * direction))
  const goToday = () => setAnchor(startOfDay(new Date()))
  const open = (id: string) => navigation.navigate('ScheduleItem', { id })
  const toggle = (group: ScheduleGroup) =>
    setHidden((current) => {
      const next = new Set(current)
      if (next.has(group)) next.delete(group)
      else next.add(group)
      return next
    })

  return (
    <AppShell active="schedule">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <FadeIn style={styles.header}>
          <Text style={type.title} accessibilityRole="header">
            Your schedule
          </Text>
          <Text style={type.description}>Appointments, consultations and reminders, shown in your phone's time zone.</Text>
        </FadeIn>

        {state.status === 'ready' && state.data.pendingChanges > 0 ? (
          <View style={styles.changes} accessibilityRole="alert">
            <RefreshCw size={16} color={colors.pending} strokeWidth={1.8} />
            <Text style={styles.changesText}>
              <Text style={styles.changesStrong}>
                {state.data.pendingChanges === 1 ? 'An appointment has changed. ' : `${state.data.pendingChanges} appointments have changed. `}
              </Text>
              Open the ones marked “Changed” to see what is new.
            </Text>
          </View>
        ) : null}

        <FadeIn delay={60} style={styles.toolbar}>
          <ViewToggle
            value={view}
            onChange={(next) => {
              setView(next)
              if (next === 'agenda') setAnchor(startOfDay(new Date()))
            }}
          />
          <View style={styles.nav}>
            <Pressable accessibilityRole="button" accessibilityLabel={view === 'agenda' ? 'Previous four weeks' : 'Previous week'} onPress={() => step(-1)} style={styles.round} hitSlop={4}>
              <ChevronLeft size={18} color={colors.teal} />
            </Pressable>
            <Text style={styles.rangeLabel}>{view === 'agenda' ? rangeLabel(start, end) : monthLabel(anchor)}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={view === 'agenda' ? 'Next four weeks' : 'Next week'} onPress={() => step(1)} style={styles.round} hitSlop={4}>
              <ChevronRight size={18} color={colors.teal} />
            </Pressable>
            <Pressable accessibilityRole="button" onPress={goToday} style={styles.todayButton}>
              <Text style={styles.todayButtonText}>Today</Text>
            </Pressable>
          </View>
          <CategoryFilters groups={groups} hidden={hidden} onToggle={toggle} />
          {view === 'day' ? <DayStrip weekStart={startOfWeek(anchor)} selected={anchor} busy={busy} onSelect={setAnchor} /> : null}
        </FadeIn>

        {state.status === 'loading' ? <SkeletonCard label="Loading your schedule" /> : null}

        {state.status === 'error' ? (
          <View style={styles.error}>
            <Alert tone="error">{state.message}</Alert>
            <Button
              variant="secondary"
              onPress={() => {
                setState({ status: 'loading' })
                load()
              }}
              iconEnd={<RotateCcw size={15} color={colors.teal} />}
              style={styles.retry}
            >
              Try again
            </Button>
          </View>
        ) : null}

        {state.status === 'ready' ? (
          <View style={[styles.list, stale && styles.stale]}>
            {view === 'agenda' ? (
              byDay.length ? (
                byDay.map(([day, dayList]) => <DayGroup key={day} day={new Date(day)} items={dayList} now={now} onOpen={open} />)
              ) : (
                <Empty text="Nothing planned in these four weeks." />
              )
            ) : dayItems.length ? (
              <DayGroup day={anchor} items={dayItems} now={now} onOpen={open} />
            ) : (
              <Empty text={`Nothing planned for ${/^(Today|Tomorrow)$/.test(dayHeading(anchor)) ? dayHeading(anchor).toLowerCase() : dayHeading(anchor)}.`} />
            )}
          </View>
        ) : null}
      </ScrollView>
    </AppShell>
  )
}

function Empty({ text: message }: { text: string }) {
  return (
    <View style={styles.empty}>
      <CalendarDays size={22} color={colors.gold} strokeWidth={1.4} />
      <Text style={styles.emptyTitle}>{message}</Text>
      <Text style={styles.emptyText}>New appointments appear here as soon as they're booked.</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: space[4],
    paddingHorizontal: space[4],
    paddingTop: space[6],
    paddingBottom: space[10],
  },
  header: {
    gap: space[2],
  },
  changes: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
    padding: space[4],
    borderLeftWidth: 3,
    borderLeftColor: colors.pending,
    borderRadius: radius.md,
    backgroundColor: colors.pendingBg,
  },
  changesText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.text,
  },
  changesStrong: {
    fontFamily: fonts.sansSemiBold,
  },
  toolbar: {
    gap: space[3],
  },
  toggle: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    padding: 3,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  toggleItem: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: space[5],
    borderRadius: radius.pill,
  },
  toggleActive: {
    backgroundColor: colors.teal,
  },
  toggleText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  toggleTextActive: {
    color: colors.textOnTeal,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  round: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  rangeLabel: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.serif,
    fontSize: 19,
    color: colors.teal,
  },
  todayButton: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderWidth: 1,
    borderColor: 'rgba(184, 155, 110, 0.5)',
    borderRadius: radius.pill,
    backgroundColor: colors.ivory,
  },
  todayButtonText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.teal,
  },
  error: {
    gap: space[4],
  },
  retry: {
    alignSelf: 'flex-start',
  },
  list: {
    gap: space[6],
  },
  stale: {
    opacity: 0.55,
  },
  dayGroup: {
    gap: space[3],
  },
  dayHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  dayTitle: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    color: colors.teal,
  },
  empty: {
    alignItems: 'center',
    gap: space[2],
    paddingVertical: space[10],
    paddingHorizontal: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.ivorySoft,
  },
  emptyTitle: {
    textAlign: 'center',
    fontFamily: fonts.serif,
    fontSize: 21,
    lineHeight: 27,
    color: colors.teal,
  },
  emptyText: {
    textAlign: 'center',
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
})
