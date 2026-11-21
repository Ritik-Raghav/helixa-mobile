import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ArrowLeft, ArrowRight, CalendarX2, RotateCcw } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { FadeIn } from '../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { TextField } from '../../../components/ui/TextField'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'
import { type } from '../../../theme/typography'
import { AppShell } from '../../app/components/AppShell'
import { PractitionerAvatar } from '../../programmes/components/PractitionerAvatar'
import {
  bookConsultation,
  getAvailableSlots,
  getConsultation,
  getConsultationsHub,
  getPractitioners,
  rescheduleConsultation,
} from '../api/consultationsApi'
import { PractitionerChoice } from '../components/PractitionerChoice'
import { SlotPicker } from '../components/SlotPicker'
import { bookableTeam, choiceSetup, type ChoiceSetup } from '../model/practitionerChoice'
import { formatLongDay, formatTime, phoneTimeZone, PROGRAMMES } from '../model/status'
import type {
  AvailableSlots,
  ConsultationDetail,
  PractitionerChoice as Choice,
  PractitionerProfile,
  PractitionerRef,
  ProgrammeCode,
} from '../model/types'

const PURPOSE_MAX = 1000
const OFFLINE = "We couldn't reach HELIXA. Please check your connection."

type Slots = { status: 'loading' } | { status: 'error'; message: string; code?: string } | { status: 'ready'; data: AvailableSlots }

/** Who can be chosen, loaded before the first list of times so that list is already for the right practitioner. */
type Context =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; team: PractitionerProfile[]; anchor: PractitionerRef | null; moving: ConsultationDetail | null }

const offline = (failure: unknown) => failure instanceof ApiError && failure.kind !== 'http'

function failureMessage(failure: unknown) {
  if (offline(failure)) return OFFLINE
  if (failure instanceof ApiError && (failure.status === 409 || failure.status === 422)) return failure.message
  return "We couldn't confirm that time. Please try again."
}

function slotsFailure(failure: unknown): Slots {
  if (offline(failure)) return { status: 'error', message: OFFLINE }
  if (failure instanceof ApiError && (failure.status === 409 || failure.status === 422)) {
    return { status: 'error', message: failure.message, code: failure.code }
  }
  return { status: 'error', message: "We couldn't load the available times." }
}

const joinNames = (names: string[]) =>
  names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}`

function choiceHint(rescheduling: boolean, setup: ChoiceSetup, noun: string) {
  const { pinned, unavailable } = setup
  if (rescheduling) return pinned ? `Keep ${pinned.name}, or move to someone else.` : 'Choose who you would like to see.'
  if (pinned) return `You saw ${pinned.name} last time. See them again, or choose someone new.`
  const choose = `Choose a ${noun}, or take the first available time with any of them.`
  return unavailable ? `${unavailable.name}, whom you saw last time, isn't taking bookings at the moment. ${choose}` : choose
}

/** Book a consultation in one programme, or move an existing one (`consultationId`), with the practitioner of the guest's choice. */
export function BookConsultationScreen({ navigation, route }: RootScreenProps<'BookConsultation'>) {
  const { programme: bookFor, consultationId, practitioner: requested } = route.params
  const [context, setContext] = useState<Context>({ status: 'loading' })
  const [picked, setPicked] = useState<Choice | null>(null)
  const [slots, setSlots] = useState<Slots>({ status: 'loading' })
  const [choice, setChoice] = useState<string | null>(null)
  const [purpose, setPurpose] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const moving = context.status === 'ready' ? context.moving : null
  const programme: ProgrammeCode | null = bookFor ?? moving?.programme ?? null
  const look = programme ? PROGRAMMES[programme] : null

  const loadContext = useCallback(async () => {
    setContext({ status: 'loading' })
    const directory = getPractitioners().catch(() => [] as PractitionerProfile[])
    try {
      if (consultationId) {
        const [current, profiles] = await Promise.all([getConsultation(consultationId), directory])
        setContext({ status: 'ready', team: bookableTeam(profiles, current.programme), anchor: current.practitioner, moving: current })
      } else if (bookFor) {
        const [profiles, hub] = await Promise.all([directory, getConsultationsHub().catch(() => null)])
        const previous = hub?.tracks.find((track) => track.programme === bookFor)?.previous?.practitioner ?? null
        setContext({ status: 'ready', team: bookableTeam(profiles, bookFor), anchor: previous, moving: null })
      }
    } catch (failure) {
      setContext({ status: 'error', message: offline(failure) ? OFFLINE : "We couldn't load this consultation." })
    }
  }, [bookFor, consultationId])

  useEffect(() => {
    loadContext()
  }, [loadContext])

  const setup = useMemo(
    () =>
      context.status === 'ready'
        ? choiceSetup({ mode: consultationId ? 'reschedule' : 'book', team: context.team, anchor: context.anchor, requested: requested ?? null })
        : null,
    [context, consultationId, requested],
  )
  const selectedOption = setup?.options.find((option) => option.value === picked) ?? setup?.options.find((option) => option.value === setup.initial)
  const practitioner: Choice | null = setup ? (selectedOption?.value ?? setup.initial) : null

  // Only the latest request may fill the list: switching practitioner quickly must not show the previous one's times.
  const request = useRef(0)
  const loadSlots = useCallback(async () => {
    if (!practitioner || (!consultationId && !bookFor)) return
    const ticket = ++request.current
    setSlots({ status: 'loading' })
    try {
      const query = consultationId ? { consultationId } : { programme: bookFor! }
      const data = await getAvailableSlots(query, practitioner, phoneTimeZone())
      if (ticket === request.current) setSlots({ status: 'ready', data })
    } catch (failure) {
      if (ticket === request.current) setSlots(slotsFailure(failure))
    }
  }, [bookFor, consultationId, practitioner])

  useEffect(() => {
    loadSlots()
  }, [loadSlots])

  // A time taken by someone else (or not offered by the newly chosen practitioner) disappears, and with it the choice.
  const startsAt = slots.status === 'ready' && slots.data.days.some((day) => day.slots.some((slot) => slot.startsAt === choice)) ? choice : null

  const confirm = async () => {
    if (!startsAt || !programme || !practitioner) return
    setSubmitting(true)
    setError(null)
    try {
      const consultation = consultationId
        ? await rescheduleConsultation(consultationId, { startsAt, practitioner })
        : await bookConsultation({ programme, startsAt, practitioner, purpose: purpose.trim() || undefined })
      navigation.replace('Consultation', { id: consultation.id, notice: consultationId ? 'rescheduled' : 'booked' })
    } catch (failure) {
      setError(failureMessage(failure))
      const code = failure instanceof ApiError ? failure.code : undefined
      if (code === 'SLOT_TAKEN' || code === 'SLOT_UNAVAILABLE' || code === 'PRACTITIONER_UNAVAILABLE') loadSlots()
      setSubmitting(false)
    }
  }

  const changePractitioner = (value: Choice) => {
    setPicked(value)
    setError(null)
  }

  const back = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Consultations'))
  const choosing = Boolean(setup && setup.options.length > 1)
  const chosenName = selectedOption?.kind === 'person' ? selectedOption.practitioner.name : null
  const team = context.status === 'ready' ? context.team : []
  const pool = selectedOption?.kind === 'another' ? team.filter((member) => member.id !== setup?.pinned?.id) : team
  const withPerson = selectedOption?.kind === 'person' ? selectedOption.practitioner : selectedOption ? null : moving?.practitioner ?? null

  return (
    <AppShell active="consultations">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable accessibilityRole="button" onPress={back} hitSlop={8} style={styles.back}>
          <ArrowLeft size={16} color={colors.teal} />
          <Text style={styles.backText}>{consultationId ? 'Consultation' : 'Consultations'}</Text>
        </Pressable>

        <FadeIn style={styles.header}>
          {look ? <Text style={[type.eyebrow, { color: look.ink }]}>{`${look.title} · ${look.practitionerType}`}</Text> : null}
          <Text style={[type.title, styles.title]} accessibilityRole="header">
            {consultationId ? 'Choose a new time' : 'Book a consultation'}
          </Text>
          <Text style={type.description}>Times are shown in your phone's time zone. Each consultation is by video.</Text>
        </FadeIn>

        {context.status === 'loading' ? <SkeletonCard label="Loading available times" /> : null}
        {context.status === 'error' ? (
          <View style={styles.stack}>
            <Alert tone="error">{context.message}</Alert>
            <Button variant="secondary" onPress={loadContext} iconEnd={<RotateCcw size={15} color={colors.teal} />} style={styles.self}>
              Try again
            </Button>
          </View>
        ) : null}

        {setup && !choosing && setup.unavailable ? (
          <Alert tone="info">{`${setup.unavailable.name}, whom you saw last time, isn't taking bookings at the moment.`}</Alert>
        ) : null}

        {setup && choosing && look && practitioner ? (
          <FadeIn delay={40} style={[styles.card, shadow.card, styles.accent]}>
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle} accessibilityRole="header">
                Who would you like to see?
              </Text>
              <Text style={styles.hint}>{choiceHint(Boolean(consultationId), setup, look.practitionerNoun)}</Text>
            </View>
            <PractitionerChoice
              options={setup.options}
              value={practitioner}
              onChange={changePractitioner}
              practitionerNoun={look.practitionerNoun}
              disabled={submitting}
            />
          </FadeIn>
        ) : null}

        {context.status === 'ready' ? (
        <FadeIn delay={60} style={[styles.card, shadow.card, !choosing && styles.accent]}>
          {choosing ? (
            <Text style={styles.cardTitle} accessibilityRole="header">
              {chosenName ? `Times with ${chosenName}` : 'Available times'}
            </Text>
          ) : null}
          {slots.status === 'loading' ? <SkeletonCard label="Loading available times" /> : null}
          {slots.status === 'error' ? (
            <View style={styles.stack}>
              <Alert tone="error">{slots.message}</Alert>
              {slots.code !== 'PRACTITIONER_UNAVAILABLE' && slots.code !== 'CHANGE_CUTOFF_PASSED' && slots.code !== 'NOT_CHANGEABLE' ? (
                <Button variant="secondary" onPress={loadSlots} iconEnd={<RotateCcw size={15} color={colors.teal} />} style={styles.self}>
                  Try again
                </Button>
              ) : null}
            </View>
          ) : null}
          {slots.status === 'ready' ? (
            slots.data.days.length ? (
              <SlotPicker days={slots.data.days} value={startsAt} onChange={setChoice} />
            ) : (
              <View style={styles.empty}>
                <CalendarX2 size={22} color={colors.gold} strokeWidth={1.4} />
                <Text style={styles.emptyTitle}>{chosenName ? `No free times with ${chosenName} just now` : 'No times available just now'}</Text>
                <Text style={styles.emptyText}>
                  {choosing
                    ? 'New times open every day. You could choose someone else above, check again soon, or message the Concierge Desk and we will arrange one for you.'
                    : 'New times open every day. Please check again soon, or message the Concierge Desk and we will arrange one for you.'}
                </Text>
              </View>
            )
          ) : null}
        </FadeIn>
        ) : null}

        {context.status === 'ready' ? (
        <FadeIn delay={100} style={[styles.card, shadow.card]}>
          <Text style={styles.cardTitle}>Your consultation</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>With</Text>
            {withPerson ? (
              <View style={styles.person}>
                <PractitionerAvatar photoUrl={withPerson.photoUrl} size={26} />
                <Text style={styles.rowValue}>{withPerson.name}</Text>
              </View>
            ) : pool.length ? (
              <View style={styles.person}>
                <View style={styles.avatars}>
                  {pool.slice(0, 3).map((member, index) => (
                    <View key={member.id} style={index ? styles.overlap : undefined}>
                      <PractitionerAvatar photoUrl={member.photoUrl} size={26} />
                    </View>
                  ))}
                </View>
                <View style={styles.poolText}>
                  <Text style={styles.rowValue}>{selectedOption?.kind === 'another' ? 'Someone new' : 'First available'}</Text>
                  <Text style={styles.poolNames}>{joinNames(pool.map((member) => member.name))}</Text>
                </View>
              </View>
            ) : (
              <Text style={styles.rowValue}>{look?.practitionerType ?? '—'}</Text>
            )}
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Length</Text>
            <Text style={styles.rowValue}>{slots.status === 'ready' ? slots.data.durationMinutes : 45} minutes · video</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>When</Text>
            <Text style={[styles.rowValue, !startsAt && styles.placeholder]}>{startsAt ? `${formatLongDay(startsAt)}, ${formatTime(startsAt)}` : 'Choose a time'}</Text>
          </View>
          {!consultationId ? (
            <TextField
              label="Anything you would like to discuss? (optional)"
              value={purpose}
              onChangeText={setPurpose}
              placeholder="For example: my energy levels and sleep"
              hint="Shared only with your HELIXA practitioner."
              multiline
              maxLength={PURPOSE_MAX}
              textAlignVertical="top"
              style={styles.purpose}
            />
          ) : null}
          {error ? <Alert tone="error">{error}</Alert> : null}
          <Button onPress={confirm} disabled={!startsAt} loading={submitting} iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}>
            {consultationId ? 'Confirm new time' : 'Confirm booking'}
          </Button>
          <Text style={type.finePrint}>You can reschedule or cancel up to 24 hours before. A confirmation is sent to your email.</Text>
        </FadeIn>
        ) : null}
      </ScrollView>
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
  header: {
    gap: space[2],
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
  },
  stack: {
    gap: space[3],
  },
  self: {
    alignSelf: 'flex-start',
  },
  card: {
    gap: space[4],
    padding: space[4],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  accent: {
    borderTopWidth: 2,
    borderTopColor: colors.goldLight,
  },
  cardHead: {
    gap: space[2],
  },
  hint: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  avatars: {
    flexDirection: 'row',
  },
  overlap: {
    marginLeft: -10,
  },
  poolText: {
    flexShrink: 1,
  },
  poolNames: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  cardTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.teal,
  },
  row: {
    gap: 4,
  },
  rowLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  rowValue: {
    flexShrink: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    color: colors.text,
  },
  placeholder: {
    color: colors.textMuted,
  },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  purpose: {
    minHeight: 96,
    paddingTop: space[3],
  },
  empty: {
    alignItems: 'center',
    gap: space[2],
    paddingVertical: space[6],
  },
  emptyTitle: {
    textAlign: 'center',
    fontFamily: fonts.serif,
    fontSize: 21,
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
