import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { ArrowRight, CircleCheck, FlaskConical, PencilLine, Watch, type LucideIcon } from 'lucide-react-native'
import { Button } from '../../../../components/ui/Button'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { colors, fonts, radius, shadow, space, text } from '../../../../theme/tokens'
import { DispatchNote } from '../components/Cards'
import { DiagnosticsFrame } from '../components/DiagnosticsFrame'
import type { DiagnosticStep } from '../components/SubStepRail'
import { addressLine } from '../model/addressForm'
import { RING_NAME, TIME_SLOT_OPTIONS } from '../model/content'
import type { BloodTestRequest, BloodTestSetup, RingOrder } from '../model/types'
import { formatVisitDate } from '../model/visit'

function SummaryCard({ icon: Icon, eyebrow, title, rows, reference, onEdit }: {
  icon: LucideIcon
  eyebrow: string
  title: string
  rows: ReadonlyArray<{ label: string; value: string }>
  reference: string
  onEdit: () => void
}) {
  return (
    <View style={[styles.card, shadow.card]}>
      <View style={styles.cardHead}>
        <View style={styles.icon}>
          <Icon size={17} color={colors.teal} strokeWidth={1.6} />
        </View>
        <View style={styles.cardHeadText}>
          <Text style={styles.eyebrow}>{eyebrow}</Text>
          <Text style={styles.title}>{title}</Text>
        </View>
        <View style={styles.saved}>
          <CircleCheck size={12} color={colors.success} strokeWidth={2} />
          <Text style={styles.savedText}>Saved</Text>
        </View>
      </View>
      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <Text style={styles.rowLabel}>{row.label}</Text>
          <Text style={styles.rowValue}>{row.value}</Text>
        </View>
      ))}
      <View style={styles.cardFoot}>
        <Text style={styles.reference}>{`Reference ${reference}`}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${eyebrow.toLowerCase()}`} onPress={onEdit} hitSlop={8} style={styles.edit}>
          <PencilLine size={14} color={colors.gold} />
          <Text style={styles.editText}>Edit</Text>
        </Pressable>
      </View>
    </View>
  )
}

interface SummaryViewProps {
  blood: BloodTestSetup
  request: BloodTestRequest
  order: RingOrder
  done: ReadonlySet<DiagnosticStep>
  onSelectStep: (step: DiagnosticStep) => void
  onContinue: () => void
}

/** Both diagnostics at a glance before payment (Diagnostics sub-step 3). */
export function SummaryView({ blood, request, order, done, onSelectStep, onContinue }: SummaryViewProps) {
  const slot = TIME_SLOT_OPTIONS.find((option) => option.value === request.preferredTimeSlot)?.label
  const bloodRows = [
    { label: blood.test.collection === 'home_visit' ? 'Collection address' : 'Delivery address', value: addressLine(request.address) },
    ...(request.preferredWindow
      ? [{ label: 'Visit window', value: `${formatVisitDate(request.preferredWindow.from)} – ${formatVisitDate(request.preferredWindow.to)}${slot ? ` · ${slot}` : ''}` }]
      : []),
  ]
  const ringRows = [
    { label: 'Size', value: order.sizingKit ? 'Sizing kit first' : `Size ${order.size}` },
    { label: 'Delivery address', value: addressLine(order.address) },
  ]

  return (
    <DiagnosticsFrame
      step="summary"
      done={done}
      onSelectStep={onSelectStep}
      title="Your diagnostics"
      description="Check your blood test and ring details. You confirm everything together on the next step."
      progress={0.9}
      footerNote="You review and confirm everything on the next step."
      footerIcon={<CircleCheck size={14} strokeWidth={1.8} color={colors.success} />}
      footer={
        <Button onPress={onContinue} iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}>
          Continue to payment
        </Button>
      }
    >
      <FadeIn delay={100}>
        <SummaryCard
          icon={FlaskConical}
          eyebrow="Blood test"
          title={blood.test.name}
          rows={bloodRows}
          reference={request.reference}
          onEdit={() => onSelectStep('blood-test')}
        />
      </FadeIn>
      <FadeIn delay={160}>
        <SummaryCard icon={Watch} eyebrow="Monitoring ring" title={RING_NAME} rows={ringRows} reference={order.reference} onEdit={() => onSelectStep('ring')} />
      </FadeIn>
      <FadeIn delay={220}>
        <DispatchNote>Your kit and ring are only sent once your registration is complete.</DispatchNote>
      </FadeIn>
    </DiagnosticsFrame>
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
  cardHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
    marginBottom: space[1],
  },
  icon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    backgroundColor: colors.neutralBg,
  },
  cardHeadText: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.teal,
  },
  saved: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 3,
    paddingHorizontal: space[2],
    borderRadius: radius.pill,
    backgroundColor: colors.successBg,
  },
  savedText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.success,
  },
  row: {
    gap: 2,
    paddingTop: space[3],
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
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.text,
  },
  cardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  reference: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  edit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  editText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.gold,
  },
})
