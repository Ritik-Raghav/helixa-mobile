import React, { useCallback, useEffect, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ArrowLeft, ArrowRight, CalendarClock, ClipboardList, RotateCcw, Share2, Target } from 'lucide-react-native'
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
import { getPlan, setTaskDone } from '../api/programmesApi'
import { ContentCard, contentStyles as c } from '../components/ContentCard'
import { TaskList } from '../components/TaskList'
import { formatDate, PLAN_STATUS, PROGRAMME_LOOK } from '../model/content'
import type { Plan, PlanTask, ProgrammeCode, ProgrammeSlug } from '../model/types'

type State = { status: 'loading' } | { status: 'none' } | { status: 'error'; message: string } | { status: 'ready'; data: Plan }

/** G33: the combined plan (approved versions only; Voyage plans stay Provisional until the Blueprint, BR-18). */
export function PlanScreen({ navigation }: RootScreenProps<'Plan'>) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const plan = await getPlan()
      setState(plan ? { status: 'ready', data: plan } : { status: 'none' })
    } catch (failure) {
      const message =
        failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load your plan."
      setState((current) => (current.status === 'ready' ? current : { status: 'error', message }))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  // Ticks show at once and roll back if the save fails.
  const toggle = async (task: PlanTask, done: boolean) => {
    if (state.status !== 'ready') return
    const previous = state.data
    setError(null)
    setSavingId(task.id)
    setState({
      status: 'ready',
      data: { ...previous, tasks: previous.tasks.map((item) => (item.id === task.id ? { ...item, completedAt: done ? new Date().toISOString() : null } : item)) },
    })
    try {
      const next = await setTaskDone(task.id, done)
      if (next) setState({ status: 'ready', data: next })
    } catch (failure) {
      setState({ status: 'ready', data: previous })
      setError(failure instanceof ApiError && failure.status === 409 ? failure.message : "That didn't save. Please try again.")
    } finally {
      setSavingId(null)
    }
  }

  const back = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Programmes'))
  const openProgramme = (slug: ProgrammeSlug) => navigation.navigate('Programme', { slug })

  return (
    <AppShell active="programmes">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <Pressable accessibilityRole="button" onPress={back} hitSlop={8} style={styles.back}>
          <ArrowLeft size={16} color={colors.teal} />
          <Text style={styles.backText}>Programmes</Text>
        </Pressable>

        {state.status === 'loading' ? <SkeletonCard label="Loading your plan" /> : null}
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
        {state.status === 'none' ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Your plan isn't ready yet</Text>
            <Text style={c.text}>Your combined plan is prepared after your results are reviewed and your consultations are complete.</Text>
          </View>
        ) : null}

        {state.status === 'ready' ? (
          <PlanView plan={state.data} savingId={savingId} error={error} onToggle={toggle} onProgramme={openProgramme} onBook={() => navigation.navigate('Consultations')} />
        ) : null}
      </ScrollView>
    </AppShell>
  )
}

interface PlanViewProps {
  plan: Plan
  savingId: string | null
  error: string | null
  onToggle: (task: PlanTask, done: boolean) => void
  onProgramme: (slug: ProgrammeSlug) => void
  onBook: () => void
}

function ProgrammePart({ code, text: body, onOpen }: { code: ProgrammeCode; text: string | null; onOpen: () => void }) {
  const look = PROGRAMME_LOOK[code]
  return (
    <View style={[styles.part, { borderLeftColor: look.accent }]}>
      <Text style={styles.partTitle}>{look.title}</Text>
      <Text style={c.text}>{body ?? 'This part of your plan follows your consultation.'}</Text>
      <Pressable accessibilityRole="link" onPress={onOpen} hitSlop={6} style={styles.link}>
        <Text style={styles.linkText}>Open {look.title}</Text>
        <ArrowRight size={14} color={colors.teal} />
      </Pressable>
    </View>
  )
}

function PlanView({ plan, savingId, error, onToggle, onProgramme, onBook }: PlanViewProps) {
  const status = PLAN_STATUS[plan.status]
  const open = plan.tasks.filter((task) => !task.completedAt).length
  return (
    <>
      <FadeIn style={styles.header}>
        <View style={styles.chips}>
          <StatusChip tone={status.tone} label={status.label} style={inRow} />
          <Text style={styles.version}>Version {plan.version}</Text>
        </View>
        <Text style={type.title} accessibilityRole="header">
          My plan
        </Text>
        <Text style={type.description}>
          {plan.status === 'approved' ? '' : `${status.text} `}
          Approved{plan.approvedBy ? ` by ${plan.approvedBy.name}` : ''} on {formatDate(plan.approvedAt)}.
        </Text>
      </FadeIn>

      <FadeIn delay={60}>
        <ContentCard title={open ? `To do (${open})` : 'To do'} icon={ClipboardList}>
          {plan.tasks.length ? <TaskList tasks={plan.tasks} onToggle={onToggle} savingId={savingId} /> : <Text style={c.text}>Nothing to do right now.</Text>}
          {error ? <Alert tone="error">{error}</Alert> : null}
        </ContentCard>
      </FadeIn>

      {plan.goals.length ? (
        <FadeIn delay={100}>
          <ContentCard title="Your goals" icon={Target}>
            <View style={c.list}>
              {plan.goals.map((goal) => (
                <View key={goal} style={c.bulletRow}>
                  <View style={c.bullet} />
                  <Text style={[c.text, styles.flex]}>{goal}</Text>
                </View>
              ))}
            </View>
          </ContentCard>
        </FadeIn>
      ) : null}

      <FadeIn delay={140} style={[styles.card, shadow.card]}>
        <ProgrammePart code="CELLULAR_ADVANTAGE" text={plan.cellularAdvantage} onOpen={() => onProgramme('cellular-advantage')} />
        <ProgrammePart code="SACRED_VITALITY" text={plan.sacredVitality} onOpen={() => onProgramme('sacred-vitality')} />
      </FadeIn>

      <FadeIn delay={180}>
        <ContentCard title="Monitoring" icon={CalendarClock}>
          {plan.monitoring.length ? (
            <View style={c.list}>
              {plan.monitoring.map((item) => (
                <View key={item.what} style={c.factRow}>
                  <Text style={c.factLabel}>{item.what}</Text>
                  <Text style={c.factValue}>{item.frequency ?? 'As advised'}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={c.text}>Nothing to monitor beyond your usual check-ins.</Text>
          )}
        </ContentCard>
      </FadeIn>

      <FadeIn delay={200}>
        <ContentCard title="Referrals" icon={Share2} tone="ivory">
          {plan.referrals.length ? (
            <View style={c.list}>
              {plan.referrals.map((referral) => (
                <View key={referral.to} style={c.item}>
                  <Text style={c.itemTitle}>{referral.to}</Text>
                  {referral.reason ? <Text style={c.text}>{referral.reason}</Text> : null}
                </View>
              ))}
            </View>
          ) : (
            <Text style={c.text}>No referrals. Everything is covered within your HELIXA programmes.</Text>
          )}
        </ContentCard>
      </FadeIn>

      <FadeIn delay={220} style={[styles.card, styles.ivory]}>
        <Text style={styles.reviewLabel}>Next review</Text>
        <Text style={styles.reviewDate}>{plan.nextReviewAt ? formatDate(plan.nextReviewAt) : 'To be arranged'}</Text>
        <Button variant="secondary" onPress={onBook} style={styles.self}>
          Book a follow-up
        </Button>
      </FadeIn>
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
  flex: {
    flex: 1,
  },
  header: {
    gap: space[2],
  },
  chips: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
  },
  version: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  card: {
    gap: space[5],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  ivory: {
    gap: space[2],
    backgroundColor: colors.ivorySoft,
  },
  part: {
    gap: space[2],
    paddingLeft: space[4],
    borderLeftWidth: 3,
  },
  partTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.teal,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
    minHeight: 36,
  },
  linkText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  reviewLabel: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  reviewDate: {
    marginBottom: space[2],
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    color: colors.teal,
  },
  empty: {
    gap: space[2],
    padding: space[6],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.ivorySoft,
  },
  emptyTitle: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    color: colors.teal,
  },
})
