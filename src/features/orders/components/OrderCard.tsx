import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ArrowRight, CalendarClock, FileText, MessageSquare, Truck } from 'lucide-react-native'
import { Button } from '../../../components/ui/Button'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'
import { inRow, StatusChip } from '../../dashboard/components/StatusCard'
import { formatAppointment, formatDate } from '../model/format'
import { orderCopy, typeOf } from '../model/orderCopy'
import type { OrderSummary } from '../model/types'

interface OrderCardProps {
  order: OrderSummary
  onTrack: () => void
  onAppointment: (id: string) => void
  onReport: (id: string) => void
  onContact: () => void
}

/** G15: one order with its provider, reference, status, next step and the actions it allows (never "buy"). */
export function OrderCard({ order, onTrack, onAppointment, onReport, onContact }: OrderCardProps) {
  const { label, icon: Icon } = typeOf(order.type)
  const copy = orderCopy(order)
  const meta = [order.provider, order.reference, order.orderedAt ? `Ordered ${formatDate(order.orderedAt)}` : null].filter(Boolean).join(' · ')
  const showShipment = order.shipment?.trackingUrl && !order.completed

  return (
    <View style={[styles.card, shadow.card, order.actionRequired && styles.action]}>
      <View style={styles.top}>
        <View style={styles.icon}>
          <Icon size={19} color={colors.teal} strokeWidth={1.6} />
        </View>
        <StatusChip tone={copy.tone} label={copy.chip} style={inRow} />
      </View>
      <Text style={styles.type}>{label}</Text>
      <Text style={styles.title}>{order.title}</Text>
      {meta ? <Text style={styles.meta}>{meta}</Text> : null}

      <View style={styles.next}>
        <Text style={styles.nextLabel}>{order.completed ? 'Status' : 'Next'}</Text>
        <Text style={styles.nextText}>{copy.text}</Text>
      </View>

      {order.appointment || showShipment ? (
        <View style={styles.facts}>
          {order.appointment ? (
            <View style={styles.fact}>
              <CalendarClock size={14} color={colors.gold} strokeWidth={1.8} />
              <Text style={styles.factText}>
                {order.appointment.title}: {formatAppointment(order.appointment.startsAt, Intl.DateTimeFormat().resolvedOptions().timeZone)}
              </Text>
            </View>
          ) : null}
          {showShipment && order.shipment ? (
            <View style={styles.fact}>
              <Truck size={14} color={colors.gold} strokeWidth={1.8} />
              <Text style={styles.factText}>
                {order.shipment.courier}
                {order.shipment.expectedAt ? ` · expected ${formatDate(order.shipment.expectedAt)}` : ''}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.actions}>
        {order.trackable ? (
          <Button variant={order.completed ? 'secondary' : 'primary'} onPress={onTrack} iconEnd={<ArrowRight size={15} color={order.completed ? colors.teal : colors.textOnTeal} />}>
            Track
          </Button>
        ) : null}
        {order.appointment ? (
          <Button variant="secondary" onPress={() => onAppointment(order.appointment!.id)} iconEnd={<CalendarClock size={15} color={colors.teal} />}>
            View appointment
          </Button>
        ) : null}
        {order.reportId ? (
          <Button variant="secondary" onPress={() => onReport(order.reportId!)} iconEnd={<FileText size={15} color={colors.teal} />}>
            View report
          </Button>
        ) : null}
        <Button variant="ghost" onPress={onContact} iconEnd={<MessageSquare size={15} color={colors.teal} />}>
          {`Contact ${order.type === 'blood_test' || order.type === 'repeat_blood_test' ? 'laboratory' : 'support'}`}
        </Button>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space[1],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  action: {
    borderLeftWidth: 3,
    borderLeftColor: colors.urgent,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space[2],
  },
  icon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: colors.neutralBg,
  },
  type: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 23,
    lineHeight: 29,
    color: colors.teal,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textMuted,
  },
  next: {
    gap: 2,
    marginTop: space[3],
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.ivorySoft,
  },
  nextLabel: {
    fontFamily: fonts.sansBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  nextText: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.text,
  },
  facts: {
    gap: space[2],
    marginTop: space[3],
  },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  factText: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  actions: {
    gap: space[2],
    marginTop: space[4],
  },
})
