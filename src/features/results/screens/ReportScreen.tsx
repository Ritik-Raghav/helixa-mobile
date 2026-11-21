import React, { useCallback, useEffect, useState } from 'react'
import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ArrowLeft, ExternalLink, FileText, RotateCcw } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { FadeIn } from '../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { API_BASE_URL } from '../../../config/env'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'
import { type } from '../../../theme/typography'
import { AppShell } from '../../app/components/AppShell'
import { StatusChip } from '../../dashboard/components/StatusCard'
import { getDocumentLink, getReport } from '../api/resultsApi'
import { ValuesList } from '../components/ValuesList'
import { formatDate, REPORT_TYPE_LABEL, REVIEW_STATUS } from '../model/labels'
import type { ReportDetail } from '../model/types'

type State = { status: 'loading' } | { status: 'not-found' } | { status: 'error'; message: string } | { status: 'ready'; data: ReportDetail }

function Facts({ data }: { data: ReportDetail }) {
  const { report } = data
  const rows = [
    ['Issued by', report.source],
    ['Report date', formatDate(report.reportDate)],
    ['Sample collected', formatDate(report.collectionDate)],
    ['Received by HELIXA', formatDate(report.receivedAt)],
    ['Reference', report.reference],
  ].filter((row): row is [string, string] => Boolean(row[1]))
  return (
    <View style={styles.facts}>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.fact}>
          <Text style={styles.factLabel}>{label}</Text>
          <Text style={styles.factValue}>{value}</Text>
        </View>
      ))}
    </View>
  )
}

/** G23: one report, its details, the original file and the values copied from it. */
export function ReportScreen({ navigation, route }: RootScreenProps<'Report'>) {
  const { reportId } = route.params
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)
  const [opening, setOpening] = useState(false)
  const [openError, setOpenError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setState({ status: 'ready', data: await getReport(reportId) })
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 404) return setState({ status: 'not-found' })
      const message =
        failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load this report."
      setState((current) => (current.status === 'ready' ? current : { status: 'error', message }))
    }
  }, [reportId])

  useEffect(() => {
    load()
  }, [load])

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  // The original opens in the phone's browser through a link that works for 5 minutes.
  const openOriginal = async () => {
    setOpening(true)
    setOpenError(null)
    try {
      const { path } = await getDocumentLink(reportId)
      await Linking.openURL(`${API_BASE_URL}${path}`)
    } catch (failure) {
      setOpenError(
        failure instanceof ApiError && failure.kind !== 'http'
          ? "We couldn't reach HELIXA. Please check your connection."
          : "The original report couldn't be opened just now. Please try again.",
      )
    } finally {
      setOpening(false)
    }
  }

  const back = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Results'))

  return (
    <AppShell active="results">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <Pressable accessibilityRole="button" onPress={back} hitSlop={8} style={styles.back}>
          <ArrowLeft size={16} color={colors.teal} />
          <Text style={styles.backText}>Results</Text>
        </Pressable>

        {state.status === 'loading' ? <SkeletonCard label="Loading the report" /> : null}

        {state.status === 'not-found' || state.status === 'error' ? (
          <View style={styles.error}>
            <Alert tone="error">{state.status === 'not-found' ? "We couldn't find that report." : state.message}</Alert>
            {state.status === 'error' ? (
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
            ) : null}
          </View>
        ) : null}

        {state.status === 'ready' ? (
          <>
            <FadeIn style={styles.header}>
              <Text style={type.eyebrow}>{REPORT_TYPE_LABEL[state.data.report.type]}</Text>
              <Text style={type.title} accessibilityRole="header">
                {state.data.report.title}
              </Text>
              <StatusChip tone={REVIEW_STATUS[state.data.report.reviewStatus].tone} label={REVIEW_STATUS[state.data.report.reviewStatus].label} />
            </FadeIn>

            <FadeIn delay={80} style={[styles.card, shadow.card]}>
              <Facts data={state.data} />
              {state.data.document ? (
                <View style={styles.original}>
                  <View style={styles.originalHead}>
                    <FileText size={18} color={colors.teal} strokeWidth={1.6} />
                    <Text style={styles.originalTitle}>Shown exactly as issued</Text>
                  </View>
                  <Text style={styles.originalText}>
                    The original report opens in your phone's browser. The link works for 5 minutes and only for you.
                  </Text>
                  <Button onPress={openOriginal} loading={opening} iconEnd={<ExternalLink size={15} color={colors.textOnTeal} />}>
                    Open the original report
                  </Button>
                  {openError ? <Alert tone="error">{openError}</Alert> : null}
                </View>
              ) : null}
            </FadeIn>

            <FadeIn delay={140}>
              <ValuesList groups={state.data.valueGroups} unverifiedCount={state.data.unverifiedCount} />
            </FadeIn>

            <Text style={[type.finePrint, styles.disclaimer]}>
              HELIXA does not provide emergency care. In an emergency, call your local emergency number.
            </Text>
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
  error: {
    gap: space[4],
  },
  retry: {
    alignSelf: 'flex-start',
  },
  card: {
    gap: space[5],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  facts: {
    gap: space[3],
  },
  fact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: space[4],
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
    textAlign: 'right',
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  original: {
    gap: space[3],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  originalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  originalTitle: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.teal,
  },
  originalText: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  disclaimer: {
    paddingHorizontal: space[2],
    textAlign: 'center',
  },
})
