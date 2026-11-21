import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { ChevronRight } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { PractitionerAvatar } from '../../programmes/components/PractitionerAvatar'
import { directoryByProgramme, specialtiesLine } from '../model/directory'
import { PROGRAMMES } from '../model/status'
import type { PractitionerProfile } from '../model/types'

interface PractitionerDirectoryProps {
  directory: PractitionerProfile[]
  onOpen: (practitioner: PractitionerProfile) => void
}

function PractitionerRow({ practitioner, onOpen }: { practitioner: PractitionerProfile; onOpen: () => void }) {
  const look = PROGRAMMES[practitioner.programme]
  const detail = practitioner.qualifications ?? specialtiesLine(practitioner.specialties)
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${practitioner.name}, ${practitioner.title ?? look.practitionerType}`}
      accessibilityHint="Opens their profile"
      onPress={onOpen}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <PractitionerAvatar photoUrl={practitioner.photoUrl} size={52} />
      <View style={styles.identity}>
        <Text style={styles.name} numberOfLines={1}>
          {practitioner.name}
        </Text>
        <Text style={styles.title} numberOfLines={1}>
          {practitioner.title ?? look.practitionerType}
        </Text>
        {detail ? (
          <Text style={styles.detail} numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
      </View>
      {practitioner.bookable ? null : <Text style={styles.soon}>Opening soon</Text>}
      <ChevronRight size={17} color={colors.textMuted} strokeWidth={1.8} />
    </Pressable>
  )
}

/** G27: every published practitioner, grouped by programme; each opens their profile. */
export function PractitionerDirectory({ directory, onOpen }: PractitionerDirectoryProps) {
  const groups = directoryByProgramme(directory)
  if (groups.length === 0) return null

  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <Text style={styles.heading} accessibilityRole="header">
          Your practitioners
        </Text>
        <Text style={styles.hint}>Choose one when you book, or take the first available time.</Text>
      </View>
      {groups.map(({ programme, practitioners }) => {
        const look = PROGRAMMES[programme]
        return (
          <View key={programme} style={styles.group}>
            <View style={styles.groupHead}>
              <View style={[styles.dot, { backgroundColor: look.accent }]} />
              <Text style={[styles.groupTitle, { color: look.ink }]}>{look.title}</Text>
              <Text style={styles.count}>{`${practitioners.length} ${practitioners.length === 1 ? look.practitionerNoun : `${look.practitionerNoun}s`}`}</Text>
            </View>
            <View style={styles.card}>
              {practitioners.map((practitioner, index) => (
                <View key={practitioner.id}>
                  {index > 0 ? <View style={styles.divider} /> : null}
                  <PractitionerRow practitioner={practitioner} onOpen={() => onOpen(practitioner)} />
                </View>
              ))}
            </View>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    gap: space[4],
    marginTop: space[2],
  },
  head: {
    gap: space[1],
  },
  heading: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    color: colors.teal,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: text.sm - 1,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  group: {
    gap: space[2],
  },
  groupHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[1],
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  groupTitle: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  count: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  card: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: space[4] + 52 + space[3],
    backgroundColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[3],
    paddingHorizontal: space[4],
  },
  pressed: {
    backgroundColor: colors.ivorySoft,
  },
  identity: {
    flex: 1,
    gap: 1,
  },
  name: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
  title: {
    fontFamily: fonts.sans,
    fontSize: text.sm - 1,
    color: colors.textSecondary,
  },
  detail: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  soon: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    color: colors.pending,
  },
})
