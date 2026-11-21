import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ArrowRight, Droplet, Lock, ScanLine, Stethoscope, Watch, type LucideIcon } from 'lucide-react-native'
import { Alert } from '../../../../components/ui/Alert'
import { Button } from '../../../../components/ui/Button'
import { Chip } from '../../../../components/ui/Chip'
import { DrawnCheck } from '../../../../components/ui/DrawnCheck'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { colors, fonts, radius, shadow, space, text } from '../../../../theme/tokens'
import { AssessmentFrame } from './AssessmentFrame'

const NEXT_STEPS: ReadonlyArray<{ title: string; text: string; Icon: LucideIcon }> = [
  { title: 'Blood-test kit', text: 'The laboratory sends your blood-test kit to your door, and your results come to your HELIXA record.', Icon: Droplet },
  { title: 'Ring delivery and connection', text: 'Your health-monitoring ring arrives with simple steps to connect it to HELIXA.', Icon: Watch },
  { title: 'Scan appointment', text: 'Once your registration is complete, you choose a scan appointment at a partner clinic convenient for you.', Icon: ScanLine },
  { title: 'HELIXA professional review', text: 'Your professionals read your answers alongside your results and prepare your personalised plan.', Icon: Stethoscope },
]

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const formatDate = (date: Date) => `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`

/** G06-F: confirmation once the assessment is submitted, with what happens next. */
interface SubmittedViewProps {
  submittedAt: Date
  error: string | null
  onContinue: () => void
}

export function SubmittedView({ submittedAt, error, onContinue }: SubmittedViewProps) {
  return (
    <AssessmentFrame
      footerNote="Your answers are encrypted and seen only by your authorised HELIXA professionals."
      footerIcon={<Lock size={13} strokeWidth={1.8} color={colors.gold} />}
      footer={
        <Button onPress={onContinue} iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}>
          Continue to diagnostic setup
        </Button>
      }
    >
      <FadeIn style={styles.hero}>
        <DrawnCheck />
        <Chip style={styles.centred}>Step 04 · Assessment received</Chip>
        <Text style={styles.title} accessibilityRole="header">
          Your health assessment has been received
        </Text>
        <Text style={styles.description}>
          Your answers will be read alongside your blood-test results, scan reports and ring data, so your plan reflects the
          whole picture.
        </Text>
        <Text style={styles.received}>{`Received ${formatDate(submittedAt)}`}</Text>
      </FadeIn>

      <FadeIn delay={200} style={[styles.card, shadow.card]}>
        <Text style={styles.cardTitle}>What happens next</Text>
        {NEXT_STEPS.map(({ title, text: body, Icon }, index) => (
          <View key={title} style={[styles.step, index > 0 && styles.stepDivider]}>
            <View style={styles.stepIcon}>
              <Icon size={17} color={colors.teal} strokeWidth={1.6} />
            </View>
            <View style={styles.stepText}>
              <Text style={styles.stepTitle}>{`${index + 1}. ${title}`}</Text>
              <Text style={styles.stepBody}>{body}</Text>
            </View>
          </View>
        ))}
      </FadeIn>

      {error ? <Alert tone="error">{error}</Alert> : null}
    </AssessmentFrame>
  )
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space[3],
    paddingTop: space[4],
  },
  centred: {
    alignSelf: 'center',
  },
  title: {
    alignSelf: 'stretch',
    textAlign: 'center',
    fontFamily: fonts.serif,
    fontSize: 32,
    lineHeight: 40,
    color: colors.teal,
  },
  description: {
    alignSelf: 'stretch',
    textAlign: 'center',
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  received: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    letterSpacing: 0.4,
    color: colors.goldHover,
  },
  card: {
    gap: space[2],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  cardTitle: {
    marginBottom: space[1],
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    color: colors.teal,
  },
  step: {
    flexDirection: 'row',
    gap: space[3],
    paddingVertical: space[3],
  },
  stepDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  stepIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: 18,
    backgroundColor: colors.ivorySoft,
  },
  stepText: {
    flex: 1,
    gap: 2,
  },
  stepTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  stepBody: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
})
