import React, { useCallback, useEffect, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ArrowLeft, CalendarClock, CheckCircle2, FileText, Phone, RotateCcw, Video } from 'lucide-react-native'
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
import { PractitionerAvatar } from '../../programmes/components/PractitionerAvatar'
import { cancelConsultation, getConsultation, getConsultationsHub, getPractitioners, requestPhoneFallback } from '../api/consultationsApi'
import { useNow } from '../hooks/useNow'
import { bookableTeam, followUpChoice, type FollowUpChoice } from '../model/practitionerChoice'
import { countdown, formatDay, formatLongDay, formatTime, isActive, isJoinOpen, PROGRAMMES, statusChip, statusText } from '../model/status'
import type { ConsultationDetail } from '../model/types'

type State = { status: 'loading' } | { status: 'not-found' } | { status: 'error'; message: string } | { status: 'ready'; data: ConsultationDetail }

const NOTICES = {
  booked: 'Your consultation is booked. A confirmation is on its way to your email.',
  rescheduled: 'Your consultation has moved to the new time. A confirmation is on its way to your email.',
  cancelled: 'Your consultation is cancelled. A confirmation is on its way to your email.',
}

const conflictOr = (failure: unknown, fallback: string) =>
  failure instanceof ApiError && failure.kind === 'http' && failure.status === 409 ? failure.message : fallback

/** G28: one consultation: when, who, what to prepare, joining, changing it, and the approved notes afterwards. */
export function ConsultationScreen({ navigation, route }: RootScreenProps<'Consultation'>) {
  const { id } = route.params
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)
  const [notice, setNotice] = useState<string | null>(route.params.notice ? NOTICES[route.params.notice] : null)
  const [followUp, setFollowUp] = useState<FollowUpChoice | null>(null)
  const now = useNow(1000)

  // Offered on the programme's latest completed consultation while nothing else is booked in it.
  const loadFollowUp = useCallback(async (consultation: ConsultationDetail) => {
    if (consultation.status !== 'COMPLETED') return setFollowUp(null)
    try {
      const [hub, directory] = await Promise.all([getConsultationsHub(), getPractitioners()])
      const track = hub.tracks.find((item) => item.programme === consultation.programme)
      const latest = track && !track.active && track.previous?.consultationId === consultation.id
      setFollowUp(latest ? followUpChoice(bookableTeam(directory, consultation.programme), track.previous?.practitioner) : null)
    } catch {
      setFollowUp(null)
    }
  }, [])

  const load = useCallback(async () => {
    try {
      const data = await getConsultation(id)
      setState({ status: 'ready', data })
      loadFollowUp(data)
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 404) return setState({ status: 'not-found' })
      const message =
        failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load this consultation."
      setState((current) => (current.status === 'ready' ? current : { status: 'error', message }))
    }
  }, [id, loadFollowUp])

  useEffect(() => {
    load()
  }, [load])
  useEffect(() => navigation.addListener('focus', () => load()), [navigation, load])

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const back = () => navigation.navigate('Consultations')

  return (
    <AppShell active="consultations">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <Pressable accessibilityRole="button" onPress={back} hitSlop={8} style={styles.back}>
          <ArrowLeft size={16} color={colors.teal} />
          <Text style={styles.backText}>Consultations</Text>
        </Pressable>

        {state.status === 'loading' ? <SkeletonCard label="Loading the consultation" /> : null}
        {state.status === 'not-found' || state.status === 'error' ? (
          <View style={styles.stack}>
            <Alert tone="error">{state.status === 'not-found' ? "We couldn't find that consultation." : state.message}</Alert>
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

        {state.status === 'ready' ? (
          <Detail
            consultation={state.data}
            now={now}
            notice={notice}
            onChange={(next, message) => {
              setState({ status: 'ready', data: next })
              setNotice(message ?? null)
            }}
            onReschedule={() => navigation.navigate('BookConsultation', { consultationId: state.data.id })}
            onJoin={() => navigation.navigate('VideoVisit', { id: state.data.id })}
            onBookNew={() => navigation.navigate('BookConsultation', { programme: state.data.programme })}
            followUp={followUp}
            onBookWith={(practitioner) => navigation.navigate('BookConsultation', { programme: state.data.programme, practitioner })}
          />
        ) : null}
      </ScrollView>
    </AppShell>
  )
}

interface DetailProps {
  consultation: ConsultationDetail
  now: number
  notice: string | null
  onChange: (next: ConsultationDetail, notice?: string) => void
  onReschedule: () => void
  onJoin: () => void
  onBookNew: () => void
  followUp: FollowUpChoice | null
  /** A practitioner's id, or "another". */
  onBookWith: (practitioner: string) => void
}

function Detail({ consultation, now, notice, onChange, onReschedule, onJoin, onBookNew, followUp, onBookWith }: DetailProps) {
  const look = PROGRAMMES[consultation.programme]
  const chip = statusChip(consultation, now)
  const open = isJoinOpen(consultation, now)
  const until = consultation.status === 'BOOKED' && !open ? countdown(consultation.join.opensAt, now) : null
  const [confirmingCancel, setConfirmingCancel] = useState(false)
  const [busy, setBusy] = useState<'cancel' | 'phone' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [calledOn, setCalledOn] = useState<string | null>(null)

  const cancel = async () => {
    setBusy('cancel')
    setError(null)
    try {
      onChange(await cancelConsultation(consultation.id), NOTICES.cancelled)
      setConfirmingCancel(false)
    } catch (failure) {
      setError(conflictOr(failure, "We couldn't cancel your consultation. Please try again."))
    } finally {
      setBusy(null)
    }
  }

  const askForCall = async () => {
    setBusy('phone')
    setError(null)
    try {
      const response = await requestPhoneFallback(consultation.id)
      setCalledOn(response.phone)
      onChange(response.consultation)
    } catch (failure) {
      setError(conflictOr(failure, "We couldn't send your request. Please message the Concierge Desk."))
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <FadeIn style={styles.header}>
        <View style={styles.chips}>
          <Text style={[styles.programmeChip, { backgroundColor: look.tint, color: look.ink }]}>{look.title}</Text>
          <StatusChip tone={chip.tone} label={chip.label} style={inRow} />
        </View>
        <Text style={type.title} accessibilityRole="header">
          {formatLongDay(consultation.startsAt)}
        </Text>
        <Text style={styles.time}>{`${formatTime(consultation.startsAt)}–${formatTime(consultation.endsAt)} · ${consultation.kind === 'FOLLOW_UP' ? 'Follow-up' : 'Initial consultation'}`}</Text>
        <Text style={type.description}>
          {statusText(consultation, now)}
          {until ? <Text style={styles.until}>{` Opens ${until}.`}</Text> : null}
        </Text>
      </FadeIn>

      {notice ? (
        <View style={styles.notice} accessibilityRole="alert">
          <CheckCircle2 size={18} color={colors.success} strokeWidth={1.7} />
          <Text style={styles.noticeText}>{notice}</Text>
        </View>
      ) : null}
      {error ? <Alert tone="error">{error}</Alert> : null}

      {open || consultation.status === 'WAITING_ROOM' || consultation.status === 'IN_PROGRESS' || consultation.status === 'PRACTITIONER_DELAYED' ? (
        <FadeIn style={[styles.card, styles.join]}>
          <View style={styles.joinHead}>
            <Video size={18} color={colors.goldLight} strokeWidth={1.6} />
            <Text style={styles.joinTitle}>Your consultation is open</Text>
          </View>
          <Text style={styles.joinText}>
            Join by video from here. Find a quiet, private place; your practitioner will admit you from the waiting room.
          </Text>
          <Button variant="secondary" onPress={onJoin} iconEnd={<Video size={15} color={colors.teal} />}>
            Join video consultation
          </Button>
          {consultation.phoneFallbackRequestedAt || calledOn ? (
            <View style={styles.called}>
              <Phone size={16} color={colors.goldLight} strokeWidth={1.8} />
              <Text style={styles.calledText}>
                {calledOn ? `Your practitioner will call you on ${calledOn}.` : 'Your practitioner will call you on your registered number.'} Please keep your phone close.
              </Text>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={askForCall}
              disabled={busy === 'phone'}
              hitSlop={8}
              style={styles.callLink}
            >
              <Phone size={15} color={colors.goldLight} strokeWidth={1.8} />
              <Text style={styles.callLinkText}>{busy === 'phone' ? 'Sending your request…' : 'Video not working? Ask to be called instead'}</Text>
            </Pressable>
          )}
        </FadeIn>
      ) : null}

      <FadeIn delay={60} style={[styles.card, shadow.card, styles.accent]}>
        <View style={styles.person}>
          <PractitionerAvatar photoUrl={consultation.practitioner?.photoUrl ?? null} size={48} />
          <View style={styles.flex}>
            <Text style={styles.personName}>{consultation.practitioner?.name ?? look.practitionerType}</Text>
            <Text style={styles.personRole}>{consultation.practitioner?.title ?? look.practitionerType}</Text>
          </View>
        </View>
        <Row label="When" value={`${formatDay(consultation.startsAt)}, ${formatTime(consultation.startsAt)}–${formatTime(consultation.endsAt)}`} />
        <Row label="Length" value={`${consultation.durationMinutes} minutes · video`} />
        {consultation.purpose ? <Row label="You'd like to discuss" value={consultation.purpose} /> : null}

        {isActive(consultation) && (consultation.change.canReschedule || consultation.change.canCancel) ? (
          <View style={styles.actions}>
            {consultation.change.canReschedule ? (
              <Button variant="secondary" onPress={onReschedule} iconEnd={<CalendarClock size={15} color={colors.teal} />}>
                Reschedule
              </Button>
            ) : null}
            {consultation.change.canCancel ? (
              confirmingCancel ? (
                <View style={styles.confirm}>
                  <Text style={styles.confirmTitle}>Cancel this consultation?</Text>
                  <Button variant="secondary" onPress={cancel} loading={busy === 'cancel'}>
                    Yes, cancel it
                  </Button>
                  <Button variant="ghost" onPress={() => setConfirmingCancel(false)} disabled={busy === 'cancel'}>
                    Keep it
                  </Button>
                </View>
              ) : (
                <Pressable accessibilityRole="button" onPress={() => setConfirmingCancel(true)} hitSlop={6} style={styles.quiet}>
                  <Text style={styles.quietText}>Cancel consultation</Text>
                </Pressable>
              )
            ) : null}
            <Text style={type.finePrint}>
              {consultation.change.reschedulesLeft > 0
                ? `Changes are possible until ${formatDay(consultation.change.deadline)}, ${formatTime(consultation.change.deadline)}.`
                : 'This consultation has already been moved as many times as allowed. The Concierge Desk can help.'}
            </Text>
          </View>
        ) : null}

        {(consultation.status === 'MISSED' || consultation.status === 'CANCELLED') && (
          <Button onPress={onBookNew} iconEnd={<CalendarClock size={15} color={colors.textOnTeal} />}>
            Book a new time
          </Button>
        )}
      </FadeIn>

      {consultation.preparation.length && isActive(consultation) ? (
        <FadeIn delay={100} style={[styles.card, styles.ivory]}>
          <Text style={styles.cardTitle}>Before you join</Text>
          {consultation.preparation.map((step) => (
            <View key={step} style={styles.bulletRow}>
              <View style={styles.bullet} />
              <Text style={styles.paragraph}>{step}</Text>
            </View>
          ))}
        </FadeIn>
      ) : null}

      {consultation.status === 'COMPLETED' ? (
        <FadeIn delay={120} style={[styles.card, shadow.card]}>
          <View style={styles.joinHead}>
            <FileText size={18} color={colors.gold} strokeWidth={1.6} />
            <Text style={styles.cardTitle}>Consultation notes</Text>
          </View>
          {consultation.outcome ? (
            <>
              <Text style={styles.notes}>{consultation.outcome.text}</Text>
              <Text style={type.finePrint}>Shared on {formatDay(consultation.outcome.approvedAt)}.</Text>
            </>
          ) : (
            <Text style={styles.paragraph}>No notes shared yet. They appear here once your practitioner has approved them.</Text>
          )}
        </FadeIn>
      ) : null}

      {followUp ? (
        <FadeIn delay={140} style={[styles.card, shadow.card]}>
          <Text style={styles.cardTitle}>Book a follow-up</Text>
          <Text style={styles.paragraph}>
            {followUp.others
              ? `Continue with ${followUp.again.name}, or choose someone new for your next consultation.`
              : `Book your next consultation with ${followUp.again.name} whenever you would like to talk again.`}
          </Text>
          <Button onPress={() => onBookWith(followUp.again.id)} iconEnd={<CalendarClock size={15} color={colors.textOnTeal} />}>
            {`Book with ${followUp.again.name}`}
          </Button>
          {followUp.others ? (
            <Button variant="secondary" onPress={() => onBookWith('another')}>
              Someone new
            </Button>
          ) : null}
        </FadeIn>
      ) : null}

      <Text style={[type.finePrint, styles.center]}>HELIXA does not provide emergency care. In an emergency, call your local emergency number.</Text>
    </>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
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
  flex: {
    flex: 1,
  },
  center: {
    textAlign: 'center',
    paddingHorizontal: space[2],
  },
  header: {
    gap: space[2],
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space[2],
  },
  programmeChip: {
    paddingHorizontal: space[3],
    paddingVertical: 4,
    borderRadius: radius.pill,
    overflow: 'hidden',
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
  },
  time: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.teal,
  },
  until: {
    fontFamily: fonts.sansSemiBold,
    color: colors.teal,
  },
  notice: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.md,
    backgroundColor: colors.successBg,
  },
  noticeText: {
    flex: 1,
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
  accent: {
    borderTopWidth: 2,
    borderTopColor: colors.goldLight,
  },
  ivory: {
    gap: space[3],
    backgroundColor: colors.ivorySoft,
  },
  join: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  joinHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  joinTitle: {
    fontFamily: fonts.serif,
    fontSize: 23,
    color: colors.textOnTeal,
  },
  joinText: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textOnTeal,
  },
  called: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: 'rgba(250, 247, 242, 0.1)',
  },
  callLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: space[2],
    minHeight: 40,
  },
  callLinkText: {
    flexShrink: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.goldLight,
    textDecorationLine: 'underline',
  },
  calledText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.textOnTeal,
  },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  personName: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.teal,
  },
  personRole: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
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
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    lineHeight: 22,
    color: colors.text,
  },
  actions: {
    gap: space[2],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  confirm: {
    gap: space[2],
    padding: space[4],
    borderRadius: radius.md,
    backgroundColor: colors.ivorySoft,
  },
  confirmTitle: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.teal,
  },
  quiet: {
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
  },
  quietText: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },
  cardTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.teal,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: space[3],
  },
  bullet: {
    width: 6,
    height: 6,
    marginTop: 8,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  paragraph: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  notes: {
    fontFamily: fonts.sans,
    fontSize: text.md,
    lineHeight: 24,
    color: colors.text,
  },
})
