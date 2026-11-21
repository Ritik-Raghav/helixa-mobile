import React, { useCallback, useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ArrowLeft, ArrowRight, CalendarCheck, Clock, Languages, RotateCcw, Video } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { FadeIn } from '../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { AppShell } from '../../app/components/AppShell'
import { PractitionerAvatar } from '../../programmes/components/PractitionerAvatar'
import { getConsultationsHub, getPractitioners } from '../api/consultationsApi'
import { formatWhen, PROGRAMMES } from '../model/status'
import type { ConsultationTrack, PractitionerProfile } from '../model/types'

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'missing' }
  | { status: 'ready'; practitioner: PractitionerProfile; track: ConsultationTrack | null; durationMinutes: number | null }

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  )
}

/** G27: one published practitioner's profile, and booking with them. */
export function PractitionerScreen({ navigation, route }: RootScreenProps<'Practitioner'>) {
  const { id } = route.params
  const [state, setState] = useState<State>({ status: 'loading' })

  const load = useCallback(async () => {
    try {
      const [directory, hub] = await Promise.all([getPractitioners(), getConsultationsHub().catch(() => null)])
      const practitioner = directory.find((item) => item.id === id)
      if (!practitioner) return setState({ status: 'missing' })
      setState({
        status: 'ready',
        practitioner,
        track: hub?.tracks.find((track) => track.programme === practitioner.programme) ?? null,
        durationMinutes: hub?.rules.durationMinutes ?? null,
      })
    } catch (failure) {
      const offline = failure instanceof ApiError && failure.kind !== 'http'
      setState((current) =>
        current.status === 'ready'
          ? current
          : { status: 'error', message: offline ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load this profile." },
      )
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])
  useEffect(() => navigation.addListener('focus', () => load()), [navigation, load])

  const back = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Consultations'))
  const ready = state.status === 'ready' ? state : null
  const practitioner = ready?.practitioner
  const look = practitioner ? PROGRAMMES[practitioner.programme] : null
  const active = ready?.track?.active ?? null
  const canBook = Boolean(practitioner?.bookable && !active)

  return (
    <AppShell active="consultations">
      <ScrollView contentContainerStyle={[styles.content, canBook || active ? styles.roomForFooter : null]}>
        <Pressable accessibilityRole="button" onPress={back} hitSlop={8} style={styles.back}>
          <ArrowLeft size={16} color={colors.teal} />
          <Text style={styles.backText}>Consultations</Text>
        </Pressable>

        {state.status === 'loading' ? <SkeletonCard label="Loading the profile" /> : null}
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
        {state.status === 'missing' ? <Alert tone="info">This profile isn't available any more.</Alert> : null}

        {practitioner && look ? (
          <>
            <FadeIn style={styles.hero}>
              <PractitionerAvatar photoUrl={practitioner.photoUrl} size={96} />
              <View style={styles.heroText}>
                <Text style={[styles.eyebrow, { color: look.ink }]}>{practitioner.title ?? look.practitionerType}</Text>
                <Text style={styles.name} accessibilityRole="header">
                  {practitioner.name}
                </Text>
                {practitioner.qualifications ? <Text style={styles.qualifications}>{practitioner.qualifications}</Text> : null}
              </View>
              <View style={[styles.programme, { backgroundColor: look.tint }]}>
                <View style={[styles.programmeDot, { backgroundColor: look.accent }]} />
                <Text style={[styles.programmeText, { color: look.ink }]}>{look.title}</Text>
              </View>
            </FadeIn>

            <FadeIn delay={60} style={styles.card}>
              {practitioner.bio ? (
                <Section title="About">
                  <Text style={styles.bio}>{practitioner.bio}</Text>
                </Section>
              ) : null}
              {practitioner.specialties.length ? (
                <Section title="Specialties">
                  <View style={styles.tags}>
                    {practitioner.specialties.map((specialty) => (
                      <View key={specialty} style={[styles.tag, { backgroundColor: look.tint }]}>
                        <Text style={[styles.tagText, { color: look.ink }]}>{specialty}</Text>
                      </View>
                    ))}
                  </View>
                </Section>
              ) : null}
              <Section title="Consultations">
                <View style={styles.facts}>
                  <View style={styles.fact}>
                    <Video size={15} color={colors.gold} strokeWidth={1.8} />
                    <Text style={styles.factText}>Private video consultation in the app</Text>
                  </View>
                  {ready?.durationMinutes ? (
                    <View style={styles.fact}>
                      <Clock size={15} color={colors.gold} strokeWidth={1.8} />
                      <Text style={styles.factText}>{`${ready.durationMinutes} minutes`}</Text>
                    </View>
                  ) : null}
                  {practitioner.languages.length ? (
                    <View style={styles.fact}>
                      <Languages size={15} color={colors.gold} strokeWidth={1.8} />
                      <Text style={styles.factText}>{practitioner.languages.join(' · ')}</Text>
                    </View>
                  ) : null}
                </View>
              </Section>
            </FadeIn>

            {!practitioner.bookable ? (
              <Alert tone="info">{`${practitioner.name} isn't taking bookings yet. Times will open here soon; the Concierge Desk can help in the meantime.`}</Alert>
            ) : null}
          </>
        ) : null}
      </ScrollView>

      {practitioner && look && (canBook || active) ? (
        <View style={styles.footer}>
          {active ? (
            <>
              <View style={styles.booked}>
                <CalendarCheck size={16} color={colors.teal} strokeWidth={1.8} />
                <Text style={styles.bookedText} numberOfLines={2}>
                  {`Your ${look.title} consultation is booked for ${formatWhen(active.startsAt)}${active.practitioner ? ` with ${active.practitioner.name}` : ''}.`}
                </Text>
              </View>
              <Button variant="secondary" onPress={() => navigation.navigate('Consultation', { id: active.id })} iconEnd={<ArrowRight size={15} color={colors.teal} />}>
                View consultation
              </Button>
            </>
          ) : (
            <Button
              onPress={() => navigation.navigate('BookConsultation', { programme: practitioner.programme, practitioner: practitioner.id })}
              iconEnd={<ArrowRight size={15} color={colors.textOnTeal} />}
              accessibilityHint="Choose a time with this practitioner"
            >
              {`Book with ${practitioner.name}`}
            </Button>
          )}
        </View>
      ) : null}
    </AppShell>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: space[4],
    paddingHorizontal: space[4],
    paddingTop: space[4],
    paddingBottom: space[10],
  },
  roomForFooter: {
    paddingBottom: 140,
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
  },
  backText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  stack: {
    gap: space[3],
  },
  self: {
    alignSelf: 'flex-start',
  },
  hero: {
    alignItems: 'center',
    gap: space[3],
    paddingTop: space[2],
  },
  heroText: {
    alignItems: 'center',
    gap: 2,
  },
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  name: {
    fontFamily: fonts.serif,
    fontSize: 30,
    lineHeight: 36,
    color: colors.teal,
    textAlign: 'center',
  },
  qualifications: {
    fontFamily: fonts.sans,
    fontSize: text.sm - 1,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  programme: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingVertical: 5,
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
  },
  programmeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  programmeText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
  },
  card: {
    gap: space[5],
    padding: space[5],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  section: {
    gap: space[2],
  },
  sectionTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  bio: {
    fontFamily: fonts.sans,
    fontSize: text.md,
    lineHeight: 23,
    color: colors.text,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
  },
  tag: {
    paddingVertical: 5,
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
  },
  tagText: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
  },
  facts: {
    gap: space[2],
  },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  factText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    color: colors.text,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    gap: space[3],
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.ivory,
  },
  booked: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  bookedText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm - 1,
    lineHeight: 19,
    color: colors.textSecondary,
  },
})
