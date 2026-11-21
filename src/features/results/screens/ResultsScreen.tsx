import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { FileText, RotateCcw } from 'lucide-react-native'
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
import { getResults } from '../api/resultsApi'
import { PhaseTabs } from '../components/PhaseTabs'
import { ReportCard } from '../components/ReportCard'
import { ReviewBanner } from '../components/ReviewBanner'
import { phaseFilters, type PhaseFilter } from '../model/labels'
import type { ResultsList } from '../model/types'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: ResultsList }

const describeError = (failure: unknown) =>
  failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load your results."

/** G22: every result the guest has, over time. Pull down to check for new ones. */
export function ResultsScreen({ navigation }: RootScreenProps<'Results'>) {
  const { session } = useSession()
  const route = session.status === 'signed-in' ? session.user.route : null
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)
  const [filter, setFilter] = useState<PhaseFilter>('all')

  const load = useCallback(async () => {
    try {
      setState({ status: 'ready', data: await getResults() })
    } catch (failure) {
      setState((current) => (current.status === 'ready' ? current : { status: 'error', message: describeError(failure) }))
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

  const reports = useMemo(() => (state.status === 'ready' ? state.data.reports : []), [state])
  const filters = useMemo(
    () =>
      phaseFilters(route).map((option) => ({
        ...option,
        count: option.value === 'all' ? reports.length : reports.filter((report) => report.phase === option.value).length,
      })),
    [route, reports],
  )
  const visible = filter === 'all' ? reports : reports.filter((report) => report.phase === filter)

  return (
    <AppShell active="results">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <FadeIn style={styles.header}>
          <Text style={type.title} accessibilityRole="header">
            Your results
          </Text>
          <Text style={type.description}>
            Every laboratory, scan and onboard report in one record. Original reports appear here as soon as they arrive.
          </Text>
        </FadeIn>

        {state.status === 'loading' ? <SkeletonCard label="Loading your results" /> : null}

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
          <>
            {state.data.awaitingReview ? (
              <FadeIn delay={80}>
                <ReviewBanner />
              </FadeIn>
            ) : null}
            {!state.data.lab.reachable ? (
              <Alert tone="info">
                We couldn't check with the laboratory just now, so a newly released result may take a little longer to appear.
              </Alert>
            ) : null}

            {reports.length ? (
              <>
                <FadeIn delay={120}>
                  <PhaseTabs options={filters} value={filter} onChange={setFilter} />
                </FadeIn>
                {visible.length ? (
                  visible.map((report, index) => (
                    <FadeIn key={report.id} delay={Math.min(160 + index * 40, 320)}>
                      <ReportCard report={report} onOpen={() => navigation.navigate('Report', { reportId: report.id })} />
                    </FadeIn>
                  ))
                ) : (
                  <Text style={styles.none}>No reports here yet.</Text>
                )}
              </>
            ) : (
              <FadeIn delay={120} style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <FileText size={22} color={colors.gold} strokeWidth={1.4} />
                </View>
                <Text style={styles.emptyTitle}>Your results will appear here once received</Text>
                <Text style={styles.emptyText}>
                  Original reports from the laboratory and scan clinic arrive here first. Your HELIXA professionals then review
                  them with you.
                </Text>
              </FadeIn>
            )}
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
    marginBottom: space[1],
  },
  error: {
    gap: space[4],
  },
  retry: {
    alignSelf: 'flex-start',
  },
  none: {
    paddingVertical: space[8],
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: text.sm,
    color: colors.textMuted,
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
  emptyIcon: {
    marginBottom: space[2],
  },
  emptyTitle: {
    textAlign: 'center',
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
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
