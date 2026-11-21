import React, { useCallback, useEffect, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ArrowRight, CalendarClock, ChevronRight, CircleCheck, ClipboardList, Droplet, RotateCcw, ScanLine, Watch, type LucideIcon } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { FadeIn } from '../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'
import { type } from '../../../theme/typography'
import { AppShell } from '../../app/components/AppShell'
import { useSession } from '../../auth/session/SessionContext'
import { inRow, StatusChip } from '../../dashboard/components/StatusCard'
import { bloodTestCopy, reviewCopy, ringCopy, SCAN_COPY, type StatusCopy } from '../../dashboard/model/statusCopy'
import { getProgrammesHub } from '../api/programmesApi'
import { PractitionerAvatar } from '../components/PractitionerAvatar'
import { TaskList } from '../components/TaskList'
import { formatDate, formatDayTime, PLAN_STATUS, PROGRAMME_LOOK, PROGRAMME_STATUS } from '../model/content'
import type { ProgrammeCard, ProgrammesHub, ProgrammeSlug } from '../model/types'

interface DiagnosticsProps {
  diagnostics: ProgrammesHub['diagnostics']
  onTrackBloodTest: (orderId: string) => void
  onTrackRing: (orderId: string) => void
}

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: ProgrammesHub }

function ProgrammeSummary({ programme, onOpen }: { programme: ProgrammeCard; onOpen: (slug: ProgrammeSlug) => void }) {
  const look = PROGRAMME_LOOK[programme.type]
  const status = PROGRAMME_STATUS[programme.status] ?? PROGRAMME_STATUS.awaiting_review
  const Icon = look.icon
  return (
    <View style={[styles.programme, shadow.card, { borderTopColor: look.accent }]}>
      <View style={styles.programmeTop}>
        <View style={[styles.programmeIcon, { backgroundColor: look.tint, borderColor: look.border }]}>
          <Icon size={20} color={look.ink} strokeWidth={1.5} />
        </View>
        <StatusChip tone={status.tone} label={status.label} style={inRow} />
      </View>
      <Text style={styles.lead}>{look.practitionerType}</Text>
      <Text style={styles.programmeName}>{look.title}</Text>
      {programme.goals.length ? (
        <View style={styles.goals}>
          {programme.goals.map((goal) => (
            <View key={goal} style={[styles.goal, { backgroundColor: look.tint }]}>
              <Text style={[styles.goalText, { color: look.ink }]}>{goal}</Text>
            </View>
          ))}
        </View>
      ) : null}
      <View style={styles.facts}>
        <View style={styles.fact}>
          <Text style={styles.factLabel}>With</Text>
          {programme.practitioner ? (
            <View style={styles.person}>
              <PractitionerAvatar photoUrl={programme.practitioner.photoUrl} size={28} />
              <Text style={styles.factValue}>{programme.practitioner.name}</Text>
            </View>
          ) : (
            <Text style={styles.factValue}>Assigned at your first consultation</Text>
          )}
        </View>
        <View style={styles.fact}>
          <Text style={styles.factLabel}>Next consultation</Text>
          <View style={styles.person}>
            {programme.nextConsultation ? <CalendarClock size={14} color={colors.gold} /> : null}
            <Text style={styles.factValue}>{programme.nextConsultation ? formatDayTime(programme.nextConsultation.startsAt) : 'None booked'}</Text>
          </View>
        </View>
        {programme.nextReviewAt ? (
          <View style={styles.fact}>
            <Text style={styles.factLabel}>Next review</Text>
            <Text style={styles.factValue}>{formatDate(programme.nextReviewAt)}</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.note}>{status.text}</Text>
      <Button variant="secondary" onPress={() => onOpen(look.slug)} iconEnd={<ArrowRight size={15} color={colors.teal} />}>
        Open programme
      </Button>
    </View>
  )
}

interface DiagnosticItem {
  label: string
  icon: LucideIcon
  copy: StatusCopy
  /** Opens the order's tracking screen; null while there is nothing to track. */
  onPress: (() => void) | null
}

/** The diagnostics both programmes share (G30): one card each, matching the website and Home. */
function Diagnostics({ diagnostics, onTrackBloodTest, onTrackRing }: DiagnosticsProps) {
  const { bloodTest, ring } = diagnostics
  const items: DiagnosticItem[] = [
    {
      label: 'Blood test',
      icon: Droplet,
      copy: bloodTestCopy(bloodTest ? { status: bloodTest.status } : null),
      onPress: bloodTest ? () => onTrackBloodTest(bloodTest.id) : null,
    },
    { label: 'Scan', icon: ScanLine, copy: SCAN_COPY, onPress: null },
    {
      label: 'Monitoring ring',
      icon: Watch,
      copy: ringCopy(ring ? { status: ring.status } : null),
      onPress: ring ? () => onTrackRing(ring.id) : null,
    },
  ]

  return (
    <View style={styles.diagnostics}>
      {items.map(({ label, icon: Icon, copy, onPress }) => {
        const body = (
          <>
            <View style={styles.diagnosticIcon}>
              <Icon size={17} color={colors.teal} strokeWidth={1.6} />
            </View>
            <Text style={styles.diagnosticLabel} numberOfLines={1}>
              {label}
            </Text>
            <StatusChip tone={copy.tone} label={copy.chip} style={inRow} />
            {/* The arrow's space is kept on every card so the chips line up. */}
            <View style={styles.chevron}>{onPress ? <ChevronRight size={16} color={colors.textMuted} /> : null}</View>
          </>
        )
        return onPress ? (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${copy.chip}`}
            accessibilityHint="Opens tracking"
            onPress={onPress}
            style={({ pressed }) => [styles.diagnostic, shadow.card, pressed && styles.diagnosticPressed]}
          >
            {body}
          </Pressable>
        ) : (
          <View key={label} accessible accessibilityLabel={`${label}: ${copy.chip}`} style={[styles.diagnostic, shadow.card]}>
            {body}
          </View>
        )
      })}
    </View>
  )
}

/** G30: both programmes, always shown (BR-02), with the plan, tasks and shared diagnostics. */
export function ProgrammesScreen({ navigation }: RootScreenProps<'Programmes'>) {
  const { session } = useSession()
  const voyage = session.status === 'signed-in' && session.user.route === 'voyage'
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    try {
      setState({ status: 'ready', data: await getProgrammesHub() })
    } catch (failure) {
      const message =
        failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load your programmes."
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

  const data = state.status === 'ready' ? state.data : null
  const plan = data?.plan ? PLAN_STATUS[data.plan.status] : null
  const review = data ? reviewCopy(data.review) : null

  return (
    <AppShell active="programmes">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <FadeIn style={styles.header}>
          <Text style={type.title} accessibilityRole="header">
            Programmes
          </Text>
          <Text style={type.description}>Cellular Advantage™ and Sacred Vitality™: a medical and an Ayurvedic programme, shaped around you.</Text>
        </FadeIn>

        {state.status === 'loading' ? <SkeletonCard label="Loading your programmes" /> : null}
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

        {data ? (
          <>
            <FadeIn delay={60} style={styles.included}>
              <CircleCheck size={18} color={colors.success} strokeWidth={1.7} />
              <Text style={styles.includedText}>
                Both programmes are included in your HELIXA {voyage ? 'package' : 'membership'}. They run side by side, linked to the same diagnostics.
              </Text>
            </FadeIn>

            {data.programmes.map((programme, index) => (
              <FadeIn key={programme.type} delay={100 + index * 60}>
                <ProgrammeSummary programme={programme} onOpen={(slug) => navigation.navigate('Programme', { slug })} />
              </FadeIn>
            ))}

            <FadeIn delay={220} style={[styles.card, shadow.card, styles.accent]}>
              <View style={styles.planHead}>
                <Text style={styles.cardTitle}>My plan</Text>
                <StatusChip tone={plan?.tone ?? 'neutral'} label={plan && data.plan ? `${plan.label} · v${data.plan.version}` : 'No plan yet'} style={inRow} />
              </View>
              <Text style={styles.text}>
                {data.plan
                  ? `${plan?.text} Approved ${formatDate(data.plan.approvedAt)}.${data.plan.nextReviewAt ? ` Next review ${formatDate(data.plan.nextReviewAt)}.` : ''}`
                  : 'Your combined plan brings both programmes together. It is prepared after your results are reviewed and your consultations are complete.'}
              </Text>
              {data.plan ? (
                <Button onPress={() => navigation.navigate('Plan')} iconEnd={<ArrowRight size={15} color={colors.textOnTeal} />}>
                  View my combined plan
                </Button>
              ) : null}
            </FadeIn>

            <FadeIn delay={260} style={[styles.card, styles.ivory]}>
              <View style={styles.planHead}>
                <View style={styles.person}>
                  <ClipboardList size={17} color={colors.gold} strokeWidth={1.6} />
                  <Text style={styles.cardTitle}>To do</Text>
                </View>
              </View>
              {data.tasks.length ? (
                <>
                  <TaskList tasks={data.tasks} />
                  <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Plan')} hitSlop={6} style={styles.link}>
                    <Text style={styles.linkText}>Tick them off in My plan</Text>
                    <ArrowRight size={14} color={colors.teal} />
                  </Pressable>
                </>
              ) : (
                <Text style={styles.text}>{data.plan ? 'Nothing to do right now.' : 'Your tasks appear here with your plan.'}</Text>
              )}
            </FadeIn>

            <FadeIn delay={300} style={styles.stack}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle} accessibilityRole="header">
                  Shared diagnostics
                </Text>
                {review ? <Text style={styles.text}>{`${review.headline}. ${review.text}`}</Text> : null}
              </View>
              <Diagnostics
                diagnostics={data.diagnostics}
                onTrackBloodTest={(orderId) => navigation.navigate('BloodTestTracking', { orderId })}
                onTrackRing={(orderId) => navigation.navigate('RingTracking', { orderId })}
              />
            </FadeIn>

            <View style={styles.footnote}>
              <View style={styles.footRule} />
              <Text style={styles.footText}>Your HELIXA professionals recommend the right emphasis for each programme based on your diagnostics and goals.</Text>
            </View>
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
  included: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.successBg,
  },
  includedText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.text,
  },
  programme: {
    gap: space[2],
    padding: space[5],
    borderWidth: 1,
    borderTopWidth: 3,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  programmeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space[1],
  },
  programmeIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 21,
  },
  lead: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  programmeName: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 34,
    color: colors.teal,
  },
  goals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
  },
  goal: {
    paddingHorizontal: space[3],
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  goalText: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
  },
  facts: {
    gap: space[3],
    marginTop: space[2],
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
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
    fontSize: text.sm,
    color: colors.text,
  },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  note: {
    marginVertical: space[2],
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  card: {
    gap: space[3],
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
    backgroundColor: colors.ivorySoft,
  },
  planHead: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
  },
  cardTitle: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    color: colors.teal,
  },
  text: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
    minHeight: 40,
  },
  linkText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  sectionHead: {
    gap: space[2],
    marginTop: space[3],
  },
  sectionTitle: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    color: colors.teal,
  },
  diagnostics: {
    gap: space[3],
  },
  diagnostic: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 64,
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  diagnosticPressed: {
    borderColor: colors.goldLight,
    backgroundColor: colors.ivorySoft,
  },
  diagnosticIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.ivorySoft,
  },
  chevron: {
    width: 16,
    alignItems: 'center',
  },
  diagnosticLabel: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  footnote: {
    flexDirection: 'row',
    gap: space[3],
    marginTop: space[2],
  },
  footRule: {
    width: 2,
    borderRadius: 1,
    backgroundColor: colors.goldLight,
  },
  footText: {
    flex: 1,
    fontFamily: fonts.serifItalic,
    fontSize: 17,
    lineHeight: 24,
    color: colors.textSecondary,
  },
})
