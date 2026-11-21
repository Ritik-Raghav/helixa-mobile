import React, { useEffect, useRef, useState, type ReactNode } from 'react'
import { Animated, LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native'
import { ChevronDown, Lock, PackageCheck, type LucideIcon } from 'lucide-react-native'
import { colors, fonts, radius, shadow, space, text } from '../../../../theme/tokens'
import type { JourneyStep } from '../model/content'

/** The included item (blood test or ring): eyebrow, serif name, "Included in your …" and details. */
export function IncludedCard({ icon: Icon, eyebrow, title, inclusion, children }: { icon: LucideIcon; eyebrow: string; title: string; inclusion: string; children: ReactNode }) {
  return (
    <View style={[styles.card, shadow.card]}>
      <View style={styles.accent} />
      <View style={styles.eyebrowRow}>
        <Icon size={14} color={colors.goldHover} strokeWidth={1.8} />
        <Text style={styles.eyebrow}>{eyebrow}</Text>
      </View>
      <Text style={styles.cardTitle} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.chip}>
        <View style={styles.chipDot} />
        <Text style={styles.chipText}>{`Included in your ${inclusion}`}</Text>
      </View>
      {children}
    </View>
  )
}

/** "How it works": the journey as a numbered vertical line. */
export function Journey({ steps, title = 'How it works' }: { steps: readonly JourneyStep[]; title?: string }) {
  return (
    <View style={styles.plain}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {steps.map(({ icon: Icon, title: stepTitle, text: body }, index) => (
        <View key={stepTitle} style={styles.journeyRow}>
          <View style={styles.journeyRail}>
            <View style={styles.journeyIcon}>
              <Icon size={16} color={colors.teal} strokeWidth={1.6} />
            </View>
            {index < steps.length - 1 ? <View style={styles.journeyLine} /> : null}
          </View>
          <View style={styles.journeyText}>
            <Text style={styles.journeyTitle}>{stepTitle}</Text>
            <Text style={styles.journeyBody}>{body}</Text>
          </View>
        </View>
      ))}
    </View>
  )
}

/** A card that opens to show more, e.g. "Before your test" or the sizing guide. */
export function Disclosure({ icon: Icon, title, hint, children }: { icon: LucideIcon; title: string; hint: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const rotation = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(rotation, { toValue: open ? 1 : 0, duration: 320, useNativeDriver: true }).start()
  }, [open, rotation])

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.create(280, 'easeInEaseOut', 'opacity'))
    setOpen((value) => !value)
  }

  return (
    <View style={[styles.disclosure, shadow.card]}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={toggle} style={styles.disclosureHead}>
        <View style={styles.disclosureIcon}>
          <Icon size={17} color={colors.gold} strokeWidth={1.6} />
        </View>
        <View style={styles.disclosureText}>
          <Text style={styles.disclosureTitle}>{title}</Text>
          <Text style={styles.disclosureHint}>{hint}</Text>
        </View>
        <Animated.View style={{ transform: [{ rotate: rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}>
          <ChevronDown size={20} color={colors.gold} />
        </Animated.View>
      </Pressable>
      {open ? <View style={styles.disclosureBody}>{children}</View> : null}
    </View>
  )
}

export function BulletList({ items }: { items: readonly string[] }) {
  return (
    <View style={styles.bullets}>
      {items.map((item) => (
        <View key={item} style={styles.bulletRow}>
          <View style={styles.bullet} />
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  )
}

/** The white form panel: icon header, title, hint and a "Private" mark. */
export function FormPanel({ icon: Icon, title, hint, children }: { icon: LucideIcon; title: string; hint: string; children: ReactNode }) {
  return (
    <View style={[styles.panel, shadow.card]}>
      <View style={styles.panelHead}>
        <View style={styles.panelIcon}>
          <Icon size={17} color={colors.teal} strokeWidth={1.6} />
        </View>
        <View style={styles.panelText}>
          <Text style={styles.panelTitle} accessibilityRole="header">
            {title}
          </Text>
          <Text style={styles.panelHint}>{hint}</Text>
        </View>
        <View style={styles.private}>
          <Lock size={10} color={colors.textMuted} strokeWidth={2} />
          <Text style={styles.privateText}>Private</Text>
        </View>
      </View>
      {children}
    </View>
  )
}

/** Reassurance that nothing leaves HELIXA before registration is complete. */
export function DispatchNote({ children }: { children: string }) {
  return (
    <View style={styles.dispatch}>
      <PackageCheck size={18} color={colors.gold} strokeWidth={1.6} />
      <View style={styles.dispatchText}>
        <Text style={styles.dispatchTitle}>Nothing is sent yet</Text>
        <Text style={styles.dispatchBody}>{children}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space[3],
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
  cardTitle: {
    fontFamily: fonts.serif,
    fontSize: 28,
    lineHeight: 35,
    color: colors.teal,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[2],
    paddingVertical: 5,
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: radius.pill,
    backgroundColor: colors.goldTint,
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
    color: colors.teal,
  },
  plain: {
    gap: space[3],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.ivorySoft,
  },
  sectionTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.teal,
  },
  journeyRow: {
    flexDirection: 'row',
    gap: space[3],
  },
  journeyRail: {
    alignItems: 'center',
  },
  journeyIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  journeyLine: {
    flex: 1,
    width: 1,
    minHeight: 14,
    marginVertical: 2,
    backgroundColor: colors.goldLight,
  },
  journeyText: {
    flex: 1,
    gap: 2,
    paddingTop: space[1],
    paddingBottom: space[3],
  },
  journeyTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  journeyBody: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  disclosure: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  disclosureHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[4],
  },
  disclosureIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: colors.goldTint,
  },
  disclosureText: {
    flex: 1,
    gap: 2,
  },
  disclosureTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
  disclosureHint: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  disclosureBody: {
    gap: space[3],
    paddingHorizontal: space[4],
    paddingTop: space[3],
    paddingBottom: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  bullets: {
    gap: space[2],
  },
  bulletRow: {
    flexDirection: 'row',
    gap: space[3],
  },
  bullet: {
    width: 5,
    height: 5,
    marginTop: 8,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  bulletText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 21,
    color: colors.text,
  },
  panel: {
    gap: space[5],
    padding: space[5],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  panelHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
  },
  panelIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
    backgroundColor: colors.neutralBg,
  },
  panelText: {
    flex: 1,
    gap: 2,
  },
  panelTitle: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.teal,
  },
  panelHint: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  private: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 3,
    paddingHorizontal: space[2],
    borderRadius: radius.pill,
    backgroundColor: colors.ivoryDeep,
  },
  privateText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  dispatch: {
    flexDirection: 'row',
    gap: space[3],
    padding: space[4],
    borderRadius: radius.lg,
    backgroundColor: colors.ivorySoft,
  },
  dispatchText: {
    flex: 1,
    gap: 2,
  },
  dispatchTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  dispatchBody: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
})
