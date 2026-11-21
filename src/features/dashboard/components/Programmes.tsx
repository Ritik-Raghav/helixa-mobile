import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Check, Flower2, Stethoscope } from 'lucide-react-native'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'
import { PROGRAMME_STATUS } from '../model/statusCopy'
import type { DashboardData, ProgrammeType } from '../model/types'
import { inRow, StatusChip } from './StatusCard'

const PROGRAMMES = {
  'cellular-advantage': {
    name: 'Cellular Advantage™',
    lead: 'Medical Doctor',
    icon: Stethoscope,
    tint: colors.sageBg,
    ink: colors.sageInk,
    accent: colors.sage,
    focus: ['Energy', 'Metabolic health', 'Sleep', 'Performance', 'Healthy ageing'],
  },
  'sacred-vitality': {
    name: 'Sacred Vitality™',
    lead: 'Ayurvedic Practitioner',
    icon: Flower2,
    tint: colors.roseBg,
    ink: colors.roseInk,
    accent: colors.rose,
    focus: ['Hormonal health', 'Sexual vitality', 'Reproductive health', 'Confidence', 'Wellbeing'],
  },
} as const

/** One of the two programmes every guest has (BR-02), in its own programme colour. */
export function ProgrammeCard({ type, status }: { type: ProgrammeType; status: string }) {
  const programme = PROGRAMMES[type]
  const state = PROGRAMME_STATUS[status] ?? PROGRAMME_STATUS.awaiting_review
  const Icon = programme.icon

  return (
    <View style={[styles.programme, shadow.card, { borderTopColor: programme.accent }]}>
      <View style={styles.programmeHead}>
        <View style={[styles.programmeIcon, { backgroundColor: programme.tint }]}>
          <Icon size={20} color={programme.ink} strokeWidth={1.5} />
        </View>
        <StatusChip tone={state.tone} label={state.label} style={inRow} />
      </View>
      <Text style={styles.programmeName}>{programme.name}</Text>
      <Text style={styles.programmeLead}>{programme.lead}</Text>
      <View style={styles.focus}>
        {programme.focus.map((area) => (
          <View key={area} style={[styles.focusChip, { backgroundColor: programme.tint }]}>
            <Text style={[styles.focusText, { color: programme.ink }]}>{area}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.programmeNote}>Your plan appears here once your HELIXA professional has reviewed your results.</Text>
    </View>
  )
}

interface Stage {
  label: string
  text: string
  done: boolean
}

function stagesFor({ diagnostics, review }: DashboardData): Stage[] {
  const ordered = diagnostics.bloodTest?.status !== 'draft' && diagnostics.ring?.status !== 'draft'
  return [
    { label: 'Diagnostics ordered', text: 'Blood test and ring', done: Boolean(ordered) },
    { label: 'Results received', text: 'Laboratory and scan reports', done: review.status !== 'awaiting_results' },
    { label: 'Clinical review', text: 'Both programmes', done: review.status === 'reviewed' },
    { label: 'Onboard assessments', text: 'During your voyage', done: false },
    { label: 'Blueprint ready', text: 'Your health roadmap', done: false },
  ]
}

/** G13 card 8: how the Personal Health Blueprint™ is coming together (approved content only, BR-04). */
export function BlueprintCard({ data }: { data: DashboardData }) {
  const stages = stagesFor(data)
  const current = stages.findIndex((stage) => !stage.done)

  return (
    <View style={[styles.blueprint, shadow.card]}>
      <View style={styles.accent} />
      <Text style={styles.eyebrow}>Pre-voyage + onboard = one Blueprint</Text>
      <View style={styles.blueprintHead}>
        <Text style={styles.blueprintTitle} accessibilityRole="header">
          Personal Health Blueprint™
        </Text>
        <StatusChip tone={current === -1 ? 'success' : 'gold'} label={current === -1 ? 'Ready' : 'Gathering information'} />
      </View>
      {stages.map((stage, index) => {
        const state = stage.done ? 'done' : index === current ? 'current' : 'upcoming'
        return (
          <View key={stage.label} style={styles.stage}>
            <View style={styles.stageRail}>
              <View style={[styles.stageDot, state === 'done' && styles.stageDone, state === 'current' && styles.stageCurrent]}>
                {state === 'done' ? (
                  <Check size={12} strokeWidth={2.6} color={colors.textOnTeal} />
                ) : (
                  <Text style={[styles.stageNumber, state === 'current' && styles.stageNumberCurrent]}>{index + 1}</Text>
                )}
              </View>
              {index < stages.length - 1 ? <View style={[styles.stageLine, state === 'done' && styles.stageLineDone]} /> : null}
            </View>
            <View style={styles.stageText}>
              <Text style={[styles.stageLabel, state === 'upcoming' && styles.muted]}>{stage.label}</Text>
              <Text style={styles.stageSub}>{stage.text}</Text>
            </View>
            <Text style={[styles.stageState, state === 'done' && styles.stageStateDone, state === 'current' && styles.stageStateCurrent]}>
              {state === 'done' ? 'Complete' : state === 'current' ? 'In progress' : 'Upcoming'}
            </Text>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  programme: {
    gap: space[1],
    padding: space[5],
    borderWidth: 1,
    borderTopWidth: 3,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  programmeHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space[2],
  },
  programmeIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
  },
  programmeName: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 33,
    color: colors.teal,
  },
  programmeLead: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.textSecondary,
  },
  focus: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space[2],
    marginVertical: space[3],
  },
  focusChip: {
    paddingVertical: 5,
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
  },
  focusText: {
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
  },
  programmeNote: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textMuted,
  },
  blueprint: {
    gap: space[2],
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
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  blueprintHead: {
    gap: space[2],
    marginBottom: space[3],
  },
  blueprintTitle: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 35,
    color: colors.teal,
  },
  stage: {
    flexDirection: 'row',
    gap: space[3],
  },
  stageRail: {
    alignItems: 'center',
  },
  stageDot: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.ivorySoft,
  },
  stageDone: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  stageCurrent: {
    borderColor: colors.gold,
    backgroundColor: colors.goldTint,
  },
  stageNumber: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
    color: colors.textMuted,
  },
  stageNumberCurrent: {
    color: colors.goldHover,
  },
  stageLine: {
    flex: 1,
    width: 1,
    minHeight: 18,
    marginVertical: 2,
    backgroundColor: colors.border,
  },
  stageLineDone: {
    backgroundColor: colors.teal,
  },
  stageText: {
    flex: 1,
    gap: 1,
    paddingTop: 3,
    paddingBottom: space[4],
  },
  stageLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  muted: {
    color: colors.textSecondary,
  },
  stageSub: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  stageState: {
    paddingTop: 5,
    fontFamily: fonts.sansSemiBold,
    fontSize: 10.5,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  stageStateDone: {
    color: colors.success,
  },
  stageStateCurrent: {
    color: colors.goldHover,
  },
})
