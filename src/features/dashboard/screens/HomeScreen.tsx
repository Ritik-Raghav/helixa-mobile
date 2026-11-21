import React, { useCallback, useEffect, useState } from 'react'
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ClipboardList, Droplet, RefreshCw, RotateCcw, ScanLine, Stethoscope, Video, Watch } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { FadeIn } from '../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, space, text } from '../../../theme/tokens'
import { AppShell } from '../../app/components/AppShell'
import { getDashboard } from '../api/dashboardApi'
import { MembershipHero, VoyageHero } from '../components/Heroes'
import { BlueprintCard, ProgrammeCard } from '../components/Programmes'
import { SectionHeading, StatusCard } from '../components/StatusCard'
import { bloodTestCopy, reviewCopy, ringCopy, SCAN_COPY, type StatusCopy } from '../model/statusCopy'
import type { DashboardData } from '../model/types'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: DashboardData }

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const formatToday = (date: Date) => `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`
const greeting = (hour: number) => (hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening')
const NOT_YET = (headline: string, body: string, chip = 'Not yet'): StatusCopy => ({ tone: 'neutral', chip, headline, text: body })

const describeError = (failure: unknown) =>
  failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load your dashboard."

function Dashboard({
  data,
  onSection,
  onTrack,
  onReport,
}: {
  data: DashboardData
  onSection: (key: 'results' | 'orders') => void
  onTrack: (orderId: string) => void
  onReport: (reportId: string) => void
}) {
  const [now] = useState(() => new Date())
  const voyage = data.user.route === 'voyage'
  const { bloodTest, ring } = data.diagnostics

  return (
    <>
      <FadeIn style={styles.header}>
        <Text style={styles.date}>{formatToday(now)}</Text>
        <Text style={styles.greeting} accessibilityRole="header">{`${greeting(now.getHours())}, ${data.firstName}`}</Text>
        <Text style={styles.summary}>
          {voyage
            ? 'Your pre-voyage diagnostics are under way. Here is where everything stands.'
            : 'Your diagnostics are under way. Here is where everything stands.'}
        </Text>
      </FadeIn>

      <FadeIn delay={100}>{voyage ? <VoyageHero /> : <MembershipHero />}</FadeIn>

      <FadeIn delay={160}>
        <StatusCard
          icon={Stethoscope}
          label="Clinical review"
          copy={reviewCopy(data.review.status)}
          action={data.review.status !== 'awaiting_results' ? { label: 'View results', onPress: () => onSection('results') } : undefined}
        />
      </FadeIn>

      <FadeIn delay={200}>
        <SectionHeading title="Your diagnostics" hint={`Included in your HELIXA ${voyage ? 'package' : 'membership'}.`} />
      </FadeIn>
      <FadeIn delay={240}>
        <StatusCard
          icon={Droplet}
          label="Blood test"
          copy={bloodTestCopy(bloodTest)}
          meta={bloodTest?.labOrderNumber ? `Laboratory order ${bloodTest.labOrderNumber}` : bloodTest?.reference}
          action={
            bloodTest?.reportId
              ? { label: 'View report', onPress: () => onReport(bloodTest.reportId!) }
              : bloodTest && bloodTest.status !== 'draft'
                ? { label: 'Track', onPress: () => onTrack(bloodTest.id) }
                : undefined
          }
        />
      </FadeIn>
      <FadeIn delay={280}>
        <StatusCard icon={ScanLine} label="Scan" copy={SCAN_COPY} />
      </FadeIn>
      <FadeIn delay={320}>
        <StatusCard icon={Watch} label="Monitoring ring" copy={ringCopy(ring)} meta={ring?.reference} />
      </FadeIn>

      <FadeIn delay={340}>
        <SectionHeading title="Your programmes" hint="Both run side by side, linked to the same diagnostics." />
      </FadeIn>
      {data.programmes.map((programme, index) => (
        <FadeIn key={programme.type} delay={Math.min(380 + index * 40, 460)}>
          <ProgrammeCard type={programme.type} status={programme.status} />
        </FadeIn>
      ))}

      {voyage ? (
        <FadeIn delay={460}>
          <BlueprintCard data={data} />
        </FadeIn>
      ) : (
        <>
          <FadeIn delay={460}>
            <SectionHeading title="Your care" />
          </FadeIn>
          <StatusCard
            icon={ClipboardList}
            label="Current plan"
            copy={NOT_YET('No plan yet', 'Your plan is prepared after your HELIXA professionals review your results.', 'Awaiting review')}
          />
          <StatusCard icon={Video} label="Consultations" copy={NOT_YET('None booked yet', 'Your two consultations are arranged once your results have been reviewed.')} />
          <StatusCard
            icon={RefreshCw}
            label="Repeat tests"
            copy={NOT_YET('Not yet scheduled', 'Your HELIXA professional sets your repeat-test schedule after your first review.')}
          />
        </>
      )}
    </>
  )
}

/** G13 (Voyage) and G14 (Non-Voyage): the guest's home. Pull down to refresh. */
export function HomeScreen({ navigation }: RootScreenProps<'Home'>) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    try {
      setState({ status: 'ready', data: await getDashboard() })
    } catch (failure) {
      setState((current) => (current.status === 'ready' ? current : { status: 'error', message: describeError(failure) }))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Coming back from a detail screen (e.g. after confirming a kit) shows the latest status.
  useEffect(() => navigation.addListener('focus', () => load()), [navigation, load])

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  return (
    <AppShell active="home">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        {state.status === 'loading' ? <SkeletonCard label="Loading your dashboard" /> : null}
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
        {state.status === 'ready' ? <Dashboard data={state.data} onSection={(key) => navigation.navigate(key === 'results' ? 'Results' : 'Orders')} onTrack={(orderId) => navigation.navigate('BloodTestTracking', { orderId })} onReport={(reportId) => navigation.navigate('Report', { reportId })} /> : null}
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
    marginBottom: space[1],
  },
  date: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  greeting: {
    fontFamily: fonts.serif,
    fontSize: 36,
    lineHeight: 45,
    color: colors.teal,
  },
  summary: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  error: {
    gap: space[4],
  },
  retry: {
    alignSelf: 'flex-start',
  },
})
