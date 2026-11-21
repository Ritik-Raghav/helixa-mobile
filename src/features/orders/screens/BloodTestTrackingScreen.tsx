import React, { useCallback, useEffect, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { ArrowLeft, ClipboardList, Droplet, RotateCcw } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { FadeIn } from '../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'
import { AppShell } from '../../app/components/AppShell'
import { StatusChip } from '../../dashboard/components/StatusCard'
import { bloodTestCopy } from '../../dashboard/model/statusCopy'
import { BulletList, Disclosure } from '../../onboarding/diagnostics/components/Cards'
import { confirmKitReceived, getBloodTestTracking } from '../api/trackingApi'
import { OrderDetails } from '../components/OrderDetails'
import { TrackingTimeline } from '../components/TrackingTimeline'
import type { BloodTestTracking } from '../model/types'

type State = { status: 'loading' } | { status: 'not-found' } | { status: 'error'; message: string } | { status: 'ready'; data: BloodTestTracking }

/** G16: where the guest's blood test has reached, from order to results. Pull down to check the laboratory again. */
export function BloodTestTrackingScreen({ navigation, route }: RootScreenProps<'BloodTestTracking'>) {
  const { orderId } = route.params
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setState({ status: 'ready', data: await getBloodTestTracking(orderId) })
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 404) return setState({ status: 'not-found' })
      const message = failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load your blood test."
      setState((current) => (current.status === 'ready' ? current : { status: 'error', message }))
    }
  }, [orderId])

  useEffect(() => {
    load()
  }, [load])

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const confirmReceipt = async () => {
    setConfirming(true)
    setActionError(null)
    try {
      setState({ status: 'ready', data: await confirmKitReceived(orderId) })
    } catch {
      setActionError("We couldn't record that just now. Please try again.")
    } finally {
      setConfirming(false)
    }
  }

  const goHome = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home'))

  return (
    <AppShell active="orders">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <Pressable accessibilityRole="button" onPress={goHome} hitSlop={8} style={styles.back}>
          <ArrowLeft size={16} color={colors.teal} />
          <Text style={styles.backText}>Home</Text>
        </Pressable>

        {state.status === 'loading' ? <SkeletonCard label="Loading your blood test" /> : null}

        {state.status === 'not-found' || state.status === 'error' ? (
          <View style={styles.error}>
            <Alert tone="error">{state.status === 'not-found' ? "We couldn't find that blood test." : state.message}</Alert>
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
          <Tracking data={state.data} confirming={confirming} actionError={actionError} onConfirmReceipt={confirmReceipt} onSection={(key) => (key === 'results' ? navigation.navigate('Results') : navigation.navigate('NewMessage', { topic: 'GENERAL' }))} />
        ) : null}
      </ScrollView>
    </AppShell>
  )
}

function Tracking({ data, confirming, actionError, onConfirmReceipt, onSection }: {
  data: BloodTestTracking
  confirming: boolean
  actionError: string | null
  onConfirmReceipt: () => void
  onSection: (key: 'results' | 'messages') => void
}) {
  const copy = bloodTestCopy({ status: data.order.status, reportId: data.reportId })
  // Preparation advice only matters until the sample has been taken.
  const sampleTaken = data.timeline.some((step) => step.status === 'sample_collected' && step.state === 'done')

  return (
    <>
      <FadeIn style={styles.header}>
        <View style={styles.eyebrowRow}>
          <Droplet size={14} color={colors.goldHover} strokeWidth={1.8} />
          <Text style={styles.eyebrow}>Blood test</Text>
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {data.order.panelName}
        </Text>
        <StatusChip tone={copy.tone} label={copy.chip} />
        <Text style={styles.summary}>{copy.text}</Text>
      </FadeIn>

      {!data.lab.reachable ? <Alert>We couldn't reach the laboratory just now, so this may not show the very latest update.</Alert> : null}
      {data.actionRequired ? (
        <Alert tone="error">
          {data.appointment?.status === 'cancelled'
            ? 'Your collection appointment was cancelled. The HELIXA team will be in touch to rebook it, or you can contact the Concierge Desk.'
            : 'The laboratory needs something from you before your test can continue. The HELIXA team will be in touch, or you can contact the Concierge Desk.'}
        </Alert>
      ) : null}

      <FadeIn delay={100} style={[styles.progress, shadow.card]}>
        <View style={styles.accent} />
        <Text style={styles.progressTitle} accessibilityRole="header">
          Progress
        </Text>
        <TrackingTimeline steps={data.timeline} collection={data.collection} />
      </FadeIn>

      <FadeIn delay={180}>
        <OrderDetails data={data} confirming={confirming} onConfirmReceipt={onConfirmReceipt} onViewResults={() => onSection('results')} onContact={() => onSection('messages')} />
      </FadeIn>
      {actionError ? <Alert tone="error">{actionError}</Alert> : null}

      {!sampleTaken && (data.preparation.length || data.medicalGuidance) ? (
        <FadeIn delay={240}>
          <Disclosure icon={ClipboardList} title="Before your test" hint="Preparation advice from the laboratory, including fasting">
            {data.preparation.length ? <BulletList items={data.preparation} /> : null}
            {data.medicalGuidance ? (
              <View style={styles.guidance}>
                <Text style={styles.guidanceTitle}>Don't wait for your results if</Text>
                <Text style={styles.guidanceBody}>{data.medicalGuidance}</Text>
              </View>
            ) : null}
          </Disclosure>
        </FadeIn>
      ) : null}
    </>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: space[4],
    paddingHorizontal: space[4],
    paddingTop: space[4],
    paddingBottom: space[10],
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[1],
    minHeight: 36,
  },
  backText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  error: {
    gap: space[4],
  },
  retry: {
    alignSelf: 'flex-start',
  },
  header: {
    gap: space[2],
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 43,
    color: colors.teal,
  },
  summary: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  progress: {
    gap: space[4],
    padding: space[5],
    paddingTop: space[6],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    top: 0,
    left: '20%',
    right: '20%',
    height: 2,
    backgroundColor: colors.gold,
    opacity: 0.75,
  },
  progressTitle: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    color: colors.teal,
  },
  guidance: {
    gap: space[1],
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.urgentBg,
  },
  guidanceTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.urgent,
  },
  guidanceBody: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.text,
  },
})
