import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { ClipboardList, MapPin, RefreshCw, Video } from 'lucide-react-native'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { inRow, StatusChip } from '../../dashboard/components/StatusCard'
import { GROUP_LABELS, isQuiet, statusOf, toneOf } from '../model/categories'
import { formatTime } from '../model/dates'
import type { ScheduleItem } from '../model/types'

interface EventCardProps {
  item: ScheduleItem
  now: number
  onOpen: () => void
}

/** One appointment: a colour rule for its kind, time, caps category, serif title, where and status. */
export function EventCard({ item, now, onOpen }: EventCardProps) {
  const tone = toneOf(item)
  const status = statusOf(item.status)
  const quiet = isQuiet(item, now)
  const where = item.group === 'consultation' ? 'Video consultation' : item.locationName

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${formatTime(item.startsAt)} to ${formatTime(item.endsAt)}, ${status.label}${item.changed ? ', changed' : ''}`}
      onPress={onOpen}
      style={({ pressed }) => [styles.card, { borderLeftColor: tone.rule }, quiet && styles.quiet, pressed && styles.pressed]}
    >
      <View style={styles.time}>
        <Text style={styles.start}>{formatTime(item.startsAt)}</Text>
        <Text style={styles.end}>{formatTime(item.endsAt)}</Text>
      </View>
      <View style={styles.body}>
        <View style={styles.top}>
          <Text style={[styles.category, { color: tone.ink }]}>{GROUP_LABELS[item.group]}</Text>
          {item.changed ? (
            <View style={styles.changed}>
              <RefreshCw size={11} color={colors.pending} strokeWidth={2} />
              <Text style={styles.changedText}>Changed</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        {where || item.practitionerName ? (
          <View style={styles.whereRow}>
            {item.group === 'consultation' ? <Video size={13} color={colors.gold} /> : <MapPin size={13} color={colors.gold} />}
            <Text style={styles.where} numberOfLines={1}>
              {[where, item.practitionerName].filter(Boolean).join(' · ')}
            </Text>
          </View>
        ) : null}
        <View style={styles.foot}>
          <StatusChip tone={status.tone} label={status.label} style={inRow} />
          {item.hasPreparation ? (
            <View style={styles.prep}>
              <ClipboardList size={12} color={colors.textSecondary} />
              <Text style={styles.prepText}>Preparation</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: space[4],
    padding: space[4],
    borderWidth: 1,
    borderLeftWidth: 3,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  quiet: {
    opacity: 0.6,
  },
  pressed: {
    borderColor: colors.goldLight,
    transform: [{ scale: 0.99 }],
  },
  time: {
    width: 46,
    paddingTop: 1,
  },
  start: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  end: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  body: {
    flex: 1,
    gap: 3,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
  },
  category: {
    fontFamily: fonts.sansBold,
    fontSize: 10.5,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  changed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  changedText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10.5,
    color: colors.pending,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 20,
    lineHeight: 25,
    color: colors.teal,
  },
  whereRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  where: {
    flexShrink: 1,
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textSecondary,
  },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    marginTop: space[2],
  },
  prep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  prepText: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.textSecondary,
  },
})
