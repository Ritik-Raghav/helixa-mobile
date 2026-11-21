import React from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowRight, Droplet, ScanLine, Watch, type LucideIcon } from 'lucide-react-native'
import { Alert } from '../../../../components/ui/Alert'
import { Button } from '../../../../components/ui/Button'
import { Chip } from '../../../../components/ui/Chip'
import { DrawnCheck } from '../../../../components/ui/DrawnCheck'
import { FadeIn } from '../../../../components/ui/FadeIn'
import { colors, fonts, radius, shadow, space, text } from '../../../../theme/tokens'
import { OnboardingHeader } from '../../components/OnboardingHeader'
import type { Checkout } from '../api/checkoutApi'

interface Placed {
  icon: LucideIcon
  title: string
  text: string
  reference?: string | null
}

interface CheckoutCompleteProps {
  checkout: Checkout
  error: string | null
  onContinue: () => void
}

/** G12: registration complete, with each order and what happens next. */
export function CheckoutComplete({ checkout, error, onContinue }: CheckoutCompleteProps) {
  const insets = useSafeAreaInsets()
  const { bloodTest, ring } = checkout
  const placed: Placed[] = [
    {
      icon: Droplet,
      title: 'Blood test sent to the laboratory',
      text: 'Your kit will be posted to you. Take your sample at home and send it back; your results come to your HELIXA record.',
      reference: bloodTest?.labOrderNumber ? `Laboratory order ${bloodTest.labOrderNumber}` : bloodTest?.reference,
    },
    {
      icon: Watch,
      title: ring?.sizingKit ? 'Sizing kit and ring ordered' : 'Monitoring ring ordered',
      text: ring?.sizingKit
        ? 'The HELIXA team sends your sizing kit first, then your ring once you have told us your size.'
        : 'The HELIXA team prepares your ring and lets you know when it is on its way.',
      reference: ring?.reference ? `Reference ${ring.reference}` : null,
    },
    {
      icon: ScanLine,
      title: 'Scan appointment',
      text: 'We will be in touch to arrange your scan at a partner clinic convenient for you.',
    },
  ]

  return (
    <View style={styles.screen}>
      <OnboardingHeader step="payment" progress={1} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space[10] }]}>
        <FadeIn style={styles.hero}>
          <DrawnCheck />
          <Chip style={styles.centred}>Registration complete</Chip>
          <Text style={styles.title} accessibilityRole="header">
            Welcome to HELIXA
          </Text>
          <Text style={styles.description}>Your diagnostics are on their way. We will keep you updated at every step.</Text>
        </FadeIn>

        <FadeIn delay={200} style={[styles.card, shadow.card]}>
          <Text style={styles.cardTitle}>What happens next</Text>
          {placed.map(({ icon: Icon, title, text: body, reference }, index) => (
            <View key={title} style={[styles.step, index > 0 && styles.stepDivider]}>
              <View style={styles.number}>
                <Text style={styles.numberText}>{index + 1}</Text>
              </View>
              <View style={styles.stepText}>
                <Text style={styles.stepTitle}>{title}</Text>
                <Text style={styles.stepBody}>{body}</Text>
                {reference ? <Text style={styles.reference}>{reference}</Text> : null}
              </View>
              <Icon size={20} color={colors.gold} strokeWidth={1.4} />
            </View>
          ))}
        </FadeIn>

        {error ? <Alert tone="error">{error}</Alert> : null}

        <FadeIn delay={320}>
          <Button onPress={onContinue} iconEnd={<ArrowRight size={16} color={colors.textOnTeal} />}>
            Go to your dashboard
          </Button>
        </FadeIn>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ivory,
  },
  content: {
    gap: space[5],
    paddingHorizontal: space[4],
    paddingTop: space[8],
  },
  hero: {
    alignItems: 'center',
    gap: space[3],
  },
  centred: {
    alignSelf: 'center',
  },
  title: {
    alignSelf: 'stretch',
    textAlign: 'center',
    fontFamily: fonts.serif,
    fontSize: 38,
    lineHeight: 48,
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
    alignItems: 'flex-start',
    gap: space[3],
    paddingVertical: space[3],
  },
  stepDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  number: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: 14,
  },
  numberText: {
    fontFamily: fonts.sansBold,
    fontSize: text.xs,
    color: colors.teal,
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
  reference: {
    marginTop: 2,
    fontFamily: fonts.sansMedium,
    fontSize: text.xs,
    color: colors.goldHover,
  },
})
