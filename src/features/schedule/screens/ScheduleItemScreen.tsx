import React, { useCallback, useEffect, useState } from 'react'
import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ArrowLeft, ArrowRight, Check, Clock, MapPin, MessageSquare, Navigation, Phone, RefreshCw, RotateCcw } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { FadeIn } from '../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'
import { type } from '../../../theme/typography'
import { AppShell } from '../../app/components/AppShell'
import { inRow, StatusChip } from '../../dashboard/components/StatusCard'
import { acknowledgeChange, getScheduleItem } from '../api/scheduleApi'
import { GROUP_LABELS, statusOf, toneOf } from '../model/categories'
import { formatTime, longWhen } from '../model/dates'
import type { ScheduleDetail } from '../model/types'

type State = { status: 'loading' } | { status: 'not-found' } | { status: 'error'; message: string } | { status: 'ready'; data: ScheduleDetail }

const money = (minor: number, currency: string) => {
  try {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(minor / 100)
  } catch {
    return `${(minor / 100).toFixed(2)} ${currency}`
  }
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowValue}>{children}</View>
    </View>
  )
}

/** G38: one appointment, its changes (G40), where, who, cost, preparation and what to do next. */
export function ScheduleItemScreen({ navigation, route }: RootScreenProps<'ScheduleItem'>) {
  const { id } = route.params
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)
  const [acknowledging, setAcknowledging] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setState({ status: 'ready', data: await getScheduleItem(id) })
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 404) return setState({ status: 'not-found' })
      const message =
        failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load this appointment."
      setState((current) => (current.status === 'ready' ? current : { status: 'error', message }))
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const acknowledge = async () => {
    setAcknowledging(true)
    setActionError(null)
    try {
      setState({ status: 'ready', data: await acknowledgeChange(id) })
    } catch {
      setActionError("We couldn't save that. Please try again.")
    } finally {
      setAcknowledging(false)
    }
  }

  const open = (url: string) => Linking.openURL(url).catch(() => setActionError("That couldn't be opened on this phone."))
  const back = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Schedule'))

  return (
    <AppShell active="schedule">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <Pressable accessibilityRole="button" onPress={back} hitSlop={8} style={styles.back}>
          <ArrowLeft size={16} color={colors.teal} />
          <Text style={styles.backText}>Schedule</Text>
        </Pressable>

        {state.status === 'loading' ? <SkeletonCard label="Loading the appointment" /> : null}

        {state.status === 'not-found' || state.status === 'error' ? (
          <View style={styles.stack}>
            <Alert tone="error">{state.status === 'not-found' ? "We couldn't find that appointment." : state.message}</Alert>
            {state.status === 'error' ? (
              <Button
                variant="secondary"
                onPress={() => {
                  setState({ status: 'loading' })
                  load()
                }}
                iconEnd={<RotateCcw size={15} color={colors.teal} />}
                style={styles.self}
              >
                Try again
              </Button>
            ) : null}
          </View>
        ) : null}

        {state.status === 'ready' ? <Detail item={state.data} acknowledging={acknowledging} actionError={actionError} onAcknowledge={acknowledge} onOpen={open} navigation={navigation} /> : null}
      </ScrollView>
    </AppShell>
  )
}

interface DetailProps {
  item: ScheduleDetail
  acknowledging: boolean
  actionError: string | null
  onAcknowledge: () => void
  onOpen: (url: string) => void
  navigation: RootScreenProps<'ScheduleItem'>['navigation']
}

function Detail({ item, acknowledging, actionError, onAcknowledge, onOpen, navigation }: DetailProps) {
  const tone = toneOf(item)
  const status = statusOf(item.status)
  const consultation = item.group === 'consultation'
  const directions = item.location.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location.address)}` : null
  const cost = item.included ? 'Included' : item.price ? money(item.price.minor, item.price.currency) : 'Charged separately'

  return (
    <>
      <FadeIn style={[styles.header, { borderLeftColor: tone.rule }]}>
        <View style={styles.chips}>
          <Text style={[styles.badge, { color: tone.ink, backgroundColor: tone.tint }]}>{GROUP_LABELS[item.group]}</Text>
          <StatusChip tone={status.tone} label={status.label} style={inRow} />
        </View>
        <Text style={type.title} accessibilityRole="header">
          {item.title}
        </Text>
        <View style={styles.when}>
          <Clock size={15} color={colors.gold} />
          <Text style={styles.whenText}>
            {longWhen(item.startsAt)}–{formatTime(item.endsAt)}
          </Text>
        </View>
      </FadeIn>

      {item.changes.length ? (
        <FadeIn delay={60} style={styles.changed}>
          <View style={styles.changedHead}>
            <RefreshCw size={16} color={colors.pending} strokeWidth={1.8} />
            <Text style={styles.changedTitle}>This appointment has changed</Text>
          </View>
          {item.changes.map((change) => (
            <Text key={change.id} style={styles.changedText}>
              {change.previousStartsAt !== change.newStartsAt ? `Moved from ${longWhen(change.previousStartsAt)} to ${longWhen(change.newStartsAt)}. ` : ''}
              {change.newLocation && change.newLocation !== change.previousLocation ? `Now at ${change.newLocation}. ` : ''}
              {change.reason ?? ''}
            </Text>
          ))}
          <Button variant="secondary" onPress={onAcknowledge} loading={acknowledging} iconEnd={<Check size={15} color={colors.teal} />} style={styles.self}>
            Got it
          </Button>
        </FadeIn>
      ) : null}

      {actionError ? <Alert tone="error">{actionError}</Alert> : null}

      <FadeIn delay={100} style={[styles.card, shadow.card]}>
        {consultation ? (
          <Row label="Where">
            <Text style={styles.value}>Video, in the HELIXA website or app{item.practitionerName ? ` · ${item.practitionerName}` : ''}</Text>
          </Row>
        ) : item.location.name || item.location.address ? (
          <Row label="Where">
            {item.location.name ? <Text style={styles.value}>{item.location.name}</Text> : null}
            {item.location.address ? <Text style={styles.valueSoft}>{item.location.address}</Text> : null}
          </Row>
        ) : null}
        {item.location.meetingPoint ? (
          <Row label="Meeting point">
            <Text style={styles.value}>{item.location.meetingPoint}</Text>
          </Row>
        ) : null}
        {item.responsibleTeam ? (
          <Row label="Arranged by">
            <Text style={styles.value}>{item.responsibleTeam}</Text>
          </Row>
        ) : null}
        {item.assignee ? (
          <Row label="With">
            <Text style={styles.value}>{item.assignee.name}</Text>
            {item.assignee.phone ? (
              <Pressable accessibilityRole="link" onPress={() => onOpen(`tel:${item.assignee!.phone!.replace(/[^\d+]/g, '')}`)} hitSlop={6} style={styles.linkRow}>
                <Phone size={13} color={colors.teal} />
                <Text style={styles.link}>{item.assignee.phone}</Text>
              </Pressable>
            ) : null}
          </Row>
        ) : null}
        <Row label="Cost">
          <Text style={styles.value}>{cost}</Text>
        </Row>
        {item.reference ? (
          <Row label="Reference">
            <Text style={styles.value}>{item.reference}</Text>
          </Row>
        ) : null}

        <View style={styles.actions}>
          {item.link?.kind === 'bloodTest' ? (
            <Button onPress={() => navigation.navigate('BloodTestTracking', { orderId: item.link!.id })} iconEnd={<ArrowRight size={15} color={colors.textOnTeal} />}>
              Track blood test
            </Button>
          ) : null}
          {item.link?.kind === 'consultation' ? (
            <Button onPress={() => navigation.navigate('Consultation', { id: item.link!.id })} iconEnd={<ArrowRight size={15} color={colors.textOnTeal} />}>
              Open consultation
            </Button>
          ) : null}
          {directions ? (
            <Button variant="secondary" onPress={() => onOpen(directions)} iconEnd={<Navigation size={15} color={colors.teal} />}>
              Get directions
            </Button>
          ) : null}
        </View>
      </FadeIn>

      {item.description ? (
        <FadeIn delay={140} style={[styles.card, shadow.card]}>
          <Text style={styles.cardTitle}>About</Text>
          <Text style={styles.paragraph}>{item.description}</Text>
        </FadeIn>
      ) : null}

      {item.preparation.length ? (
        <FadeIn delay={160} style={[styles.card, styles.ivory]}>
          <Text style={styles.cardTitle}>Before you go</Text>
          {item.preparation.map((step) => (
            <View key={step} style={styles.prepRow}>
              <View style={styles.prepDot} />
              <Text style={styles.paragraph}>{step}</Text>
            </View>
          ))}
        </FadeIn>
      ) : null}

      <FadeIn delay={180} style={[styles.card, styles.ivory]}>
        <Text style={styles.cardTitle}>Need to change something?</Text>
        <Text style={styles.paragraph}>
          {consultation
            ? 'Consultations can be moved or cancelled from the consultation page up to 24 hours before.'
            : 'The Concierge Desk can help with any change to this appointment.'}
        </Text>
        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('NewMessage', { topic: 'GENERAL' })} hitSlop={6} style={styles.linkRow}>
          <MessageSquare size={15} color={colors.teal} />
          <Text style={styles.link}>Message the Concierge Desk</Text>
        </Pressable>
      </FadeIn>

      {!consultation && (item.location.name || item.location.address) ? (
        <View style={styles.fineRow}>
          <MapPin size={13} color={colors.textMuted} />
          <Text style={[type.finePrint, styles.flex]}>Exact address details are confirmed by the provider before the visit.</Text>
        </View>
      ) : null}
    </>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: space[4],
    paddingHorizontal: space[4],
    paddingTop: space[5],
    paddingBottom: space[10],
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
    minHeight: 44,
  },
  backText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  stack: {
    gap: space[4],
  },
  self: {
    alignSelf: 'flex-start',
  },
  header: {
    gap: space[3],
    paddingLeft: space[4],
    borderLeftWidth: 3,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space[2],
  },
  badge: {
    paddingHorizontal: space[3],
    paddingVertical: 4,
    borderRadius: radius.pill,
    overflow: 'hidden',
    fontFamily: fonts.sansBold,
    fontSize: 10.5,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  when: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  whenText: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  changed: {
    gap: space[2],
    padding: space[4],
    borderLeftWidth: 3,
    borderLeftColor: colors.pending,
    borderRadius: radius.md,
    backgroundColor: colors.pendingBg,
  },
  changedHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  changedTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  changedText: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.text,
  },
  card: {
    gap: space[4],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  ivory: {
    backgroundColor: colors.ivorySoft,
  },
  row: {
    gap: 3,
  },
  rowLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  rowValue: {
    gap: 2,
  },
  value: {
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    lineHeight: 22,
    color: colors.text,
  },
  valueSoft: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[2],
    minHeight: 36,
  },
  link: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
    textDecorationLine: 'underline',
    textDecorationColor: colors.gold,
  },
  actions: {
    gap: space[2],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  cardTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.teal,
  },
  paragraph: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  prepRow: {
    flexDirection: 'row',
    gap: space[3],
  },
  prepDot: {
    width: 6,
    height: 6,
    marginTop: 8,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  fineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[2],
  },
  flex: {
    flex: 1,
  },
})
