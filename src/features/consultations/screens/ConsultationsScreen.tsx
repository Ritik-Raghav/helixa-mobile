import React, { useCallback, useEffect, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ArrowRight, CalendarClock, ChevronRight, RotateCcw, Video } from 'lucide-react-native'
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
import { getConsultationsHub, getPractitioners } from '../api/consultationsApi'
import { PractitionerDirectory } from '../components/PractitionerDirectory'
import { useNow } from '../hooks/useNow'
import { bookableTeam, followUpChoice, type FollowUpChoice } from '../model/practitionerChoice'
import { countdown, formatTime, formatWhen, isJoinOpen, PROGRAMMES, statusChip, statusText } from '../model/status'
import type { ConsultationsHub, ConsultationTrack, PractitionerProfile, ProgrammeCode } from '../model/types'

/** `directory` is null when the published profiles couldn't load: booking still works, without "see them again". */
type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: ConsultationsHub; directory: PractitionerProfile[] | null }

interface TrackCardProps {
  track: ConsultationTrack
  now: number
  /** False when no practitioner for this programme is taking bookings. */
  bookable: boolean
  /** True when more than one practitioner takes bookings, so the guest can choose. */
  choosable: boolean
  /** After a completed consultation: book with the same practitioner again, or someone new. */
  followUp: FollowUpChoice | null
  onOpen: (id: string) => void
  onBook: (programme: ProgrammeCode, practitioner?: string) => void
}

function TrackCard({ track, now, bookable, choosable, followUp, onOpen, onBook }: TrackCardProps) {
  const look = PROGRAMMES[track.programme]
  const active = track.active
  const chip = active
    ? statusChip(active, now)
    : !bookable
      ? { tone: 'neutral' as const, label: 'Opening soon' }
      : track.initialCompleted
        ? { tone: 'neutral' as const, label: 'No follow-up booked' }
        : { tone: 'pending' as const, label: 'To be booked' }
  const until = active && active.status === 'BOOKED' && !isJoinOpen(active, now) ? countdown(active.startsAt, now) : null

  return (
    <View style={[styles.track, shadow.card, { borderTopColor: look.accent }]}>
      <View style={styles.trackTop}>
        <Text style={[styles.trackType, { color: look.ink }]}>{look.practitionerType}</Text>
        <StatusChip tone={chip.tone} label={chip.label} style={inRow} />
      </View>
      <Text style={styles.trackTitle}>{look.title}</Text>
      {active ? (
        <>
          <View style={styles.facts}>
            <View style={styles.fact}>
              <Text style={styles.factLabel}>When</Text>
              <Text style={styles.factValue}>{`${formatWhen(active.startsAt)}–${formatTime(active.endsAt)}`}</Text>
            </View>
            <View style={styles.fact}>
              <Text style={styles.factLabel}>With</Text>
              {active.practitioner ? (
                <View style={styles.person}>
                  <PractitionerAvatar photoUrl={active.practitioner.photoUrl} size={26} />
                  <Text style={styles.factValue}>{active.practitioner.name}</Text>
                </View>
              ) : (
                <Text style={styles.factValue}>{look.practitionerType}</Text>
              )}
            </View>
          </View>
          <Text style={styles.status}>
            {statusText(active, now)}
            {until ? <Text style={styles.until}>{` Starts ${until}.`}</Text> : null}
          </Text>
          <Button variant={isJoinOpen(active, now) ? 'primary' : 'secondary'} onPress={() => onOpen(active.id)} iconEnd={<ArrowRight size={15} color={isJoinOpen(active, now) ? colors.textOnTeal : colors.teal} />}>
            {isJoinOpen(active, now) ? 'Open consultation' : 'View details'}
          </Button>
        </>
      ) : followUp ? (
        <>
          <View style={styles.person}>
            <PractitionerAvatar photoUrl={followUp.again.photoUrl} size={44} />
            <Text style={[styles.status, styles.flex]}>
              {'You saw '}
              <Text style={styles.name}>{followUp.again.name}</Text>
              {followUp.others ? ' last time. See them again, or choose someone new.' : ' last time. Book a follow-up whenever you would like to talk again.'}
            </Text>
          </View>
          <Button onPress={() => onBook(track.programme, followUp.again.id)} iconEnd={<Video size={15} color={colors.textOnTeal} />}>
            {`Book with ${followUp.again.name}`}
          </Button>
          {followUp.others ? (
            <Button variant="secondary" onPress={() => onBook(track.programme, 'another')}>
              Someone new
            </Button>
          ) : null}
        </>
      ) : (
        <>
          <Text style={styles.status}>
            {!bookable
              ? `${look.focus} Times will open here soon; the Concierge Desk can help in the meantime.`
              : track.initialCompleted
                ? 'Book a follow-up whenever you would like to talk again.'
                : `${look.focus}${choosable ? ` Choose your ${look.practitionerNoun}, or the first available.` : ''}`}
          </Text>
          {bookable ? (
            <Button onPress={() => onBook(track.programme)} iconEnd={<Video size={15} color={colors.textOnTeal} />}>
              {track.initialCompleted ? 'Book a follow-up' : 'Choose a time'}
            </Button>
          ) : null}
        </>
      )}
    </View>
  )
}

/** G27: both programme tracks (each with at most one active consultation), and past consultations. */
export function ConsultationsScreen({ navigation }: RootScreenProps<'Consultations'>) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)
  const now = useNow(1000)

  const load = useCallback(async () => {
    try {
      const [data, directory] = await Promise.all([getConsultationsHub(), getPractitioners().catch(() => null)])
      setState({ status: 'ready', data, directory })
    } catch (failure) {
      const message =
        failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load your consultations."
      setState((current) => (current.status === 'ready' ? current : { status: 'error', message }))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])
  useEffect(() => navigation.addListener('focus', () => load()), [navigation, load])

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const open = (id: string) => navigation.navigate('Consultation', { id })
  const book = (programme: ProgrammeCode, practitioner?: string) => navigation.navigate('BookConsultation', { programme, practitioner })
  const directory = state.status === 'ready' ? state.directory : null
  // If the profiles failed to load, assume a programme is bookable; the booking screen shows its own empty state.
  const bookable = (programme: ProgrammeCode) => !directory || directory.some((p) => p.programme === programme && p.bookable)
  const choosable = (programme: ProgrammeCode) => Boolean(directory && bookableTeam(directory, programme).length > 1)
  const followUp = (track: ConsultationTrack) =>
    state.status === 'ready' && state.directory && !track.active
      ? followUpChoice(bookableTeam(state.directory, track.programme), track.previous?.practitioner)
      : null

  return (
    <AppShell active="consultations">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <FadeIn style={styles.header}>
          <Text style={type.title} accessibilityRole="header">
            Consultations
          </Text>
          <Text style={type.description}>Private video consultations with your HELIXA doctor and Ayurvedic practitioner, one for each programme.</Text>
        </FadeIn>

        {state.status === 'loading' ? <SkeletonCard label="Loading your consultations" /> : null}
        {state.status === 'error' ? (
          <View style={styles.stack}>
            <Alert tone="error">{state.message}</Alert>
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
          </View>
        ) : null}

        {state.status === 'ready' ? (
          <>
            {state.data.tracks.map((track, index) => (
              <FadeIn key={track.programme} delay={60 + index * 60}>
                <TrackCard
                  track={track}
                  now={now}
                  bookable={bookable(track.programme)}
                  choosable={choosable(track.programme)}
                  followUp={followUp(track)}
                  onOpen={open}
                  onBook={book}
                />
              </FadeIn>
            ))}

            <FadeIn delay={200} style={styles.rules}>
              <CalendarClock size={16} color={colors.gold} strokeWidth={1.7} />
              <Text style={styles.rulesText}>
                {`Each consultation lasts ${state.data.rules.durationMinutes} minutes. You can reschedule or cancel up to ${state.data.rules.changeCutoffHours} hours before; times are shown in your phone's time zone.`}
              </Text>
            </FadeIn>

            {state.directory ? (
              <FadeIn delay={220}>
                <PractitionerDirectory directory={state.directory} onOpen={(practitioner) => navigation.navigate('Practitioner', { id: practitioner.id })} />
              </FadeIn>
            ) : null}

            {state.data.history.length ? (
              <FadeIn delay={240} style={styles.stack}>
                <Text style={styles.sectionTitle} accessibilityRole="header">
                  Past consultations
                </Text>
                <View style={[styles.history, shadow.card]}>
                  {state.data.history.map((consultation, index) => {
                    const chip = statusChip(consultation, now)
                    return (
                      <Pressable
                        key={consultation.id}
                        accessibilityRole="button"
                        onPress={() => open(consultation.id)}
                        style={({ pressed }) => [styles.historyRow, index > 0 && styles.historyDivider, pressed && styles.pressed]}
                      >
                        <View style={styles.flex}>
                          <Text style={styles.historyWhen}>{formatWhen(consultation.startsAt)}</Text>
                          <Text style={styles.historyMeta}>
                            {PROGRAMMES[consultation.programme].title}
                            {consultation.practitioner ? ` · ${consultation.practitioner.name}` : ''}
                          </Text>
                        </View>
                        <StatusChip tone={chip.tone} label={chip.label} style={inRow} />
                        <ChevronRight size={16} color={colors.textMuted} />
                      </Pressable>
                    )
                  })}
                </View>
              </FadeIn>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </AppShell>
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
  stack: {
    gap: space[3],
  },
  self: {
    alignSelf: 'flex-start',
  },
  flex: {
    flex: 1,
  },
  track: {
    gap: space[3],
    padding: space[4],
    borderWidth: StyleSheet.hairlineWidth,
    borderTopWidth: 3,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  trackTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
  },
  trackType: {
    flexShrink: 1,
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  trackTitle: {
    marginTop: -space[1],
    fontFamily: fonts.serif,
    fontSize: 25,
    lineHeight: 31,
    color: colors.teal,
  },
  facts: {
    gap: space[3],
    paddingVertical: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  fact: {
    gap: 4,
  },
  factLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  factValue: {
    flexShrink: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    color: colors.text,
  },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  status: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  until: {
    fontFamily: fonts.sansSemiBold,
    color: colors.teal,
  },
  name: {
    fontFamily: fonts.sansSemiBold,
    color: colors.teal,
  },
  rules: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.ivorySoft,
  },
  rulesText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  sectionTitle: {
    marginTop: space[2],
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    color: colors.teal,
  },
  history: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
  },
  historyDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  pressed: {
    backgroundColor: colors.ivorySoft,
  },
  historyWhen: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  historyMeta: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
})
