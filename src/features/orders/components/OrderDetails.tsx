import React from 'react'
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { ExternalLink, FileText, LifeBuoy, PackageCheck } from 'lucide-react-native'
import { Button } from '../../../components/ui/Button'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'
import { addressLine } from '../../onboarding/diagnostics/model/addressForm'
import { formatAppointment, formatDate } from '../model/format'
import type { BloodTestTracking } from '../model/types'

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  )
}

interface OrderDetailsProps {
  data: BloodTestTracking
  confirming: boolean
  onConfirmReceipt: () => void
  onViewResults: () => void
  onContact: () => void
}

/** G16 summary card: order facts plus the actions available at this stage. */
export function OrderDetails({ data, confirming, onConfirmReceipt, onViewResults, onContact }: OrderDetailsProps) {
  const { order, appointment } = data
  const address = addressLine(order.address)

  return (
    <View style={[styles.card, shadow.card]}>
      <Text style={styles.title} accessibilityRole="header">
        Order details
      </Text>
      <View>
        {order.laboratory ? <Row label="Laboratory" value={order.laboratory} /> : null}
        {order.labOrderNumber ? <Row label="Laboratory order" value={order.labOrderNumber} /> : null}
        {order.kitId ? <Row label="Kit" value={order.kitId} /> : null}
        {order.orderedAt ? <Row label="Ordered" value={formatDate(order.orderedAt)} /> : null}
        {address ? <Row label="Delivered to" value={address} /> : null}
        {appointment ? (
          <Row label={appointment.title} value={appointment.status === 'cancelled' ? 'Cancelled' : formatAppointment(appointment.startsAt, appointment.timezone)} />
        ) : null}
        {appointment?.location ? <Row label="Location" value={[appointment.location, appointment.address].filter(Boolean).join(', ')} /> : null}
        <Row label="HELIXA reference" value={order.reference} />
      </View>

      <View style={styles.actions}>
        {data.canConfirmKitReceipt ? (
          <Button onPress={onConfirmReceipt} loading={confirming} iconEnd={<PackageCheck size={16} color={colors.textOnTeal} />}>
            I've received my kit
          </Button>
        ) : null}
        {order.tracking ? (
          <Pressable
            accessibilityRole="link"
            onPress={() => order.tracking && Linking.openURL(order.tracking.url).catch(() => undefined)}
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}
          >
            <Text style={styles.linkText}>{`Track your parcel with ${order.tracking.carrier}`}</Text>
            <ExternalLink size={14} color={colors.teal} />
          </Pressable>
        ) : null}
        {data.reportId ? (
          <Button variant="secondary" onPress={onViewResults} iconEnd={<FileText size={16} color={colors.teal} />}>
            View your results
          </Button>
        ) : (
          <View style={styles.pendingResults} accessibilityRole="text">
            <FileText size={16} color={colors.textMuted} />
            <Text style={styles.pendingText}>Results not yet available</Text>
          </View>
        )}
        <Pressable accessibilityRole="button" onPress={onContact} hitSlop={8} style={({ pressed }) => [styles.contact, pressed && styles.pressed]}>
          <LifeBuoy size={15} color={colors.teal} strokeWidth={1.8} />
          <Text style={styles.contactText}>Contact the Concierge Desk</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space[3],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    color: colors.teal,
  },
  row: {
    gap: 2,
    paddingVertical: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  rowLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  rowValue: {
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    lineHeight: 22,
    color: colors.text,
  },
  actions: {
    gap: space[3],
    paddingTop: space[2],
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
  },
  linkText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  pendingResults: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.ivorySoft,
  },
  pendingText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.textMuted,
  },
  contact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    minHeight: 44,
  },
  contactText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
  },
  pressed: {
    opacity: 0.7,
  },
})
