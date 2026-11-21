import React from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { Anchor, CalendarClock, House, Video, Waves, type LucideIcon } from 'lucide-react-native'
import voyageImage from '../../../assets/images/voyage-ship.webp'
import LinearGradient from '../../../components/ui/LinearGradient'
import { colors, fonts, radius, shadow, space, text } from '../../../theme/tokens'

function HeroChip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <View style={styles.chipDot} />
      <Text style={styles.chipText}>{label}</Text>
    </View>
  )
}

function Points({ items, light = false }: { items: ReadonlyArray<{ icon: LucideIcon; label: string }>; light?: boolean }) {
  return (
    <View style={styles.points}>
      {items.map(({ icon: Icon, label }) => (
        <View key={label} style={styles.point}>
          <Icon size={15} strokeWidth={1.7} color={light ? colors.goldLight : colors.gold} />
          <Text style={[styles.pointText, light && styles.pointTextLight]}>{label}</Text>
        </View>
      ))}
    </View>
  )
}

/** G13 card 1: the voyage. Sailing data isn't connected yet (PRD Q-18), so it shows a calm pre-confirmation state. */
export function VoyageHero() {
  return (
    <View style={[styles.voyage, shadow.card]}>
      <Image source={voyageImage} style={styles.image} resizeMode="cover" accessibilityIgnoresInvertColors />
      <LinearGradient colors={['rgba(19, 48, 47, 0.15)', 'rgba(19, 48, 47, 0.55)', 'rgba(19, 48, 47, 0.92)']} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.voyageBody}>
        <HeroChip label="The Longevity Voyage" />
        <Text style={[styles.title, styles.titleLight]} accessibilityRole="header">
          Your sailing details are on their way
        </Text>
        <Text style={[styles.body, styles.bodyLight]}>
          Your departure date, ship and itinerary will appear here once your voyage is confirmed. Your countdown begins then.
        </Text>
        <Points
          light
          items={[
            { icon: Anchor, label: 'Pre-voyage diagnostics under way' },
            { icon: CalendarClock, label: 'Departure to be confirmed' },
          ]}
        />
      </View>
    </View>
  )
}

/** G14 card 1: the membership. Billing isn't connected yet, so no renewal date is shown. */
export function MembershipHero() {
  return (
    <View style={[styles.membership, shadow.card]}>
      <View style={styles.accent} />
      <HeroChip label="Monthly membership" />
      <Text style={styles.title} accessibilityRole="header">
        Care that continues at home
      </Text>
      <Text style={styles.body}>
        Your membership brings your diagnostics, both programmes and your HELIXA professionals together in one place. Billing
        details will appear here once your membership is set up.
      </Text>
      <Points
        items={[
          { icon: Waves, label: 'Diagnostics and monitoring' },
          { icon: Video, label: 'Video consultations' },
          { icon: House, label: 'Continuing care from home' },
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  voyage: {
    minHeight: 360,
    justifyContent: 'flex-end',
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.teal,
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  voyageBody: {
    gap: space[3],
    padding: space[5],
    paddingTop: space[16],
  },
  membership: {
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
    backgroundColor: 'rgba(250, 247, 242, 0.92)',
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
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.teal,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 30,
    lineHeight: 38,
    color: colors.teal,
  },
  titleLight: {
    color: colors.textOnTeal,
  },
  body: {
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  bodyLight: {
    color: 'rgba(250, 247, 242, 0.88)',
  },
  points: {
    gap: space[2],
    marginTop: space[1],
  },
  point: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  pointText: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    color: colors.text,
  },
  pointTextLight: {
    color: colors.textOnTeal,
  },
})
