import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Package, RotateCcw } from 'lucide-react-native'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { FadeIn } from '../../../components/ui/FadeIn'
import { SkeletonCard } from '../../../components/ui/SkeletonCard'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { type } from '../../../theme/typography'
import { AppShell } from '../../app/components/AppShell'
import { PhaseTabs } from '../../results/components/PhaseTabs'
import { getOrders } from '../api/ordersApi'
import { OrderCard } from '../components/OrderCard'
import type { OrderFilter, OrderList } from '../model/types'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: OrderList }

const FILTERS: readonly { value: OrderFilter; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'all', label: 'All' },
]

const EMPTY: Record<OrderFilter, string> = {
  active: 'Nothing in progress right now.',
  completed: 'Completed orders will appear here.',
  all: 'No orders yet.',
}

/** G15: every order and its live status. Tracking only: nothing to buy here. Pull down to refresh. */
export function OrdersScreen({ navigation }: RootScreenProps<'Orders'>) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [refreshing, setRefreshing] = useState(false)
  const [filter, setFilter] = useState<OrderFilter>('active')

  const load = useCallback(async () => {
    try {
      setState({ status: 'ready', data: await getOrders() })
    } catch (failure) {
      const message =
        failure instanceof ApiError && failure.kind !== 'http' ? "We couldn't reach HELIXA. Please check your connection." : "We couldn't load your orders."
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

  const items = useMemo(() => (state.status === 'ready' ? state.data.items : []), [state])
  const tabs = FILTERS.map((option) => ({
    ...option,
    count: option.value === 'all' ? items.length : items.filter((order) => (option.value === 'completed' ? order.completed : !order.completed)).length,
  }))
  // Orders that need the guest come first.
  const visible = items
    .filter((order) => (filter === 'all' ? true : filter === 'completed' ? order.completed : !order.completed))
    .sort((a, b) => Number(b.actionRequired) - Number(a.actionRequired))

  return (
    <AppShell active="orders">
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.teal]} tintColor={colors.teal} progressBackgroundColor={colors.surface} />}
      >
        <FadeIn style={styles.header}>
          <Text style={type.title} accessibilityRole="header">
            Orders
          </Text>
          <Text style={type.description}>
            Track everything included in your HELIXA programme: your blood test, ring and, later, any medication. Nothing to buy here.
          </Text>
        </FadeIn>

        {state.status === 'loading' ? <SkeletonCard label="Loading your orders" /> : null}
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
            {!state.data.lab.reachable ? (
              <Alert tone="info">We couldn't check with the laboratory just now, so your blood test may be a step behind.</Alert>
            ) : null}
            {items.length ? (
              <>
                <FadeIn delay={60}>
                  <PhaseTabs options={tabs} value={filter} onChange={setFilter} />
                </FadeIn>
                {visible.length ? (
                  visible.map((order, index) => (
                    <FadeIn key={order.id} delay={Math.min(100 + index * 40, 260)}>
                      <OrderCard
                        order={order}
                        onTrack={() =>
                          order.trackable === 'ring'
                            ? navigation.navigate('RingTracking', { orderId: order.id })
                            : navigation.navigate('BloodTestTracking', { orderId: order.id })
                        }
                        onAppointment={(id) => navigation.navigate('ScheduleItem', { id })}
                        onReport={(reportId) => navigation.navigate('Report', { reportId })}
                        onContact={() => navigation.navigate('NewMessage', { topic: 'GENERAL' })}
                      />
                    </FadeIn>
                  ))
                ) : (
                  <Text style={styles.none}>{EMPTY[filter]}</Text>
                )}
              </>
            ) : (
              <FadeIn delay={60} style={styles.empty}>
                <Package size={22} color={colors.gold} strokeWidth={1.4} />
                <Text style={styles.emptyTitle}>No orders yet</Text>
                <Text style={styles.emptyText}>
                  Your blood test and monitoring ring appear here as soon as they are sent to the laboratory and the HELIXA team.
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
  },
  stack: {
    gap: space[4],
  },
  self: {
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
  emptyTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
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
