import React from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { CircleCheck, Clock, ExternalLink, ShieldCheck } from 'lucide-react-native'
import { Alert } from '../../../../components/ui/Alert'
import { colors, fonts, radius, shadow, space, text } from '../../../../theme/tokens'
import type { CheckoutPayment } from '../api/checkoutApi'
import type { PayPalPhase } from '../hooks/usePayPalCheckout'
import { formatMoney } from '../model/money'

interface PaymentPanelProps {
  payment: CheckoutPayment
  phase: PayPalPhase
  message: { tone: 'error' | 'info'; text: string } | null
  onReopen: () => void
  onCancel: () => void
}

/** G11: the total, and how the payment is going while the guest approves it on PayPal's page. */
export function PaymentPanel({ payment, phase, message, onReopen, onCancel }: PaymentPanelProps) {
  const { product } = payment
  const price = formatMoney(product.amountMinor, product.currency)
  const monthly = product.interval === 'month'

  return (
    <View style={[styles.card, shadow.card]}>
      <View style={styles.head}>
        <Text style={styles.title} accessibilityRole="header">
          Order summary
        </Text>
        {payment.environment === 'sandbox' ? (
          <View style={styles.chip}>
            <View style={styles.chipDot} />
            <Text style={styles.chipText}>Sandbox</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.line}>
        <View style={styles.lineText}>
          <Text style={styles.lineName}>{product.name}</Text>
          <Text style={styles.lineMeta}>{monthly ? 'Monthly membership' : 'One payment'}</Text>
        </View>
        <Text style={styles.lineAmount}>{price}</Text>
      </View>
      <View style={styles.total}>
        <Text style={styles.totalLabel}>{monthly ? 'Due today' : 'Total'}</Text>
        <Text style={styles.totalAmount}>{price}</Text>
      </View>
      {monthly ? <Text style={styles.then}>{`Then ${price} every month, billed through PayPal.`}</Text> : null}

      {phase === 'waiting' || phase === 'confirming' ? (
        <View style={styles.state} accessibilityLiveRegion="polite">
          {phase === 'confirming' ? (
            <ActivityIndicator color={colors.gold} />
          ) : (
            <Clock size={20} color={colors.gold} strokeWidth={1.7} />
          )}
          <Text style={styles.stateTitle}>{phase === 'confirming' ? 'Confirming your payment' : 'Waiting for PayPal'}</Text>
          <Text style={styles.stateText}>
            {phase === 'confirming'
              ? 'PayPal has it. Placing your orders now.'
              : "Approve the payment on PayPal's page, then come back here. We confirm it automatically."}
          </Text>
          {phase === 'waiting' ? (
            <View style={styles.stateActions}>
              <Pressable accessibilityRole="button" onPress={onReopen} hitSlop={8} style={styles.stateLink}>
                <ExternalLink size={14} color={colors.teal} strokeWidth={1.8} />
                <Text style={styles.stateLinkText}>Open PayPal again</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={onCancel} hitSlop={8}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      ) : null}

      {payment.status === 'paid' ? (
        <View style={styles.state}>
          <CircleCheck size={20} color={colors.success} strokeWidth={1.7} />
          <Text style={styles.stateTitle}>Payment received</Text>
          <Text style={styles.stateText}>Finish setting up to send your blood test to the laboratory and your ring order to the HELIXA team.</Text>
        </View>
      ) : null}
      {payment.status === 'processing' ? (
        <View style={styles.state}>
          <Clock size={20} color={colors.pending} strokeWidth={1.7} />
          <Text style={styles.stateTitle}>PayPal is processing your payment</Text>
          <Text style={styles.stateText}>We'll place your orders as soon as PayPal confirms it.</Text>
        </View>
      ) : null}

      {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}

      <View style={styles.foot}>
        <View style={styles.secure}>
          <ShieldCheck size={15} color={colors.gold} strokeWidth={1.7} />
          <Text style={styles.secureText}>You pay on PayPal's own secure page, by card or with PayPal. HELIXA never sees your card or bank details.</Text>
        </View>
        {payment.environment === 'sandbox' ? (
          <Text style={styles.sandbox}>Sandbox: pay with a PayPal sandbox test account or test card. No real money is taken, and prices are for testing.</Text>
        ) : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space[3],
    padding: space[5],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    marginBottom: space[1],
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    color: colors.teal,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingVertical: 4,
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
  },
  chipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  chipText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space[4],
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  lineText: {
    flex: 1,
    gap: 2,
  },
  lineName: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  lineMeta: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  lineAmount: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  total: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  totalLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  totalAmount: {
    fontFamily: fonts.serif,
    fontSize: 30,
    lineHeight: 34,
    color: colors.teal,
  },
  then: {
    marginTop: -space[1],
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
    textAlign: 'right',
  },
  state: {
    alignItems: 'center',
    gap: space[1],
    marginTop: space[1],
    padding: space[4],
    borderRadius: radius.md,
    backgroundColor: colors.ivorySoft,
  },
  stateTitle: {
    marginTop: space[1],
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.teal,
    textAlign: 'center',
  },
  stateText: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 17,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  stateActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[5],
    marginTop: space[2],
  },
  stateLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  stateLinkText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm - 1,
    color: colors.teal,
  },
  cancelText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm - 1,
    color: colors.textMuted,
  },
  foot: {
    gap: space[2],
    marginTop: space[1],
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  secure: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[2],
  },
  secureText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  sandbox: {
    padding: space[3],
    borderRadius: radius.sm,
    backgroundColor: colors.pendingBg,
    fontFamily: fonts.sans,
    fontSize: text.xxs,
    lineHeight: 15,
    color: colors.pending,
  },
})
