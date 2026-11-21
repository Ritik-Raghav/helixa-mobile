import React, { useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Check, ChevronRight, CircleAlert, CircleDashed, CloudOff, ListChecks } from 'lucide-react-native'
import { BottomSheet } from '../../../../components/ui/BottomSheet'
import { colors, fonts, radius, space, text } from '../../../../theme/tokens'
import { reviewSection, type SectionStatus } from '../model/review'
import { answerableSections, REVIEW_SECTION_ID } from '../model/sections'
import { useAssessment } from '../state/AssessmentContext'

const STATUS: Record<SectionStatus, { label: string; tone: 'done' | 'todo' | 'warn' }> = {
  complete: { label: 'Complete', tone: 'done' },
  'optional-complete': { label: 'Complete', tone: 'done' },
  'optional-empty': { label: 'Optional', tone: 'todo' },
  missing: { label: 'Needs answers', tone: 'warn' },
  'not-started': { label: 'Not started', tone: 'todo' },
}

/** Relative wording reads the same on 12- and 24-hour phones. */
function savedAgo(savedAt: Date, now: number) {
  const minutes = Math.floor((now - savedAt.getTime()) / 60_000)
  if (minutes < 1) return 'Saved just now'
  if (minutes < 60) return `Saved ${minutes} min ago`
  return 'Saved over an hour ago'
}

function SaveStatus() {
  const { save } = useAssessment()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [save.savedAt])

  if (save.state === 'saving') return <Text style={styles.save}>Saving…</Text>
  if (save.state === 'error') {
    return (
      <View style={styles.saveRow}>
        <CloudOff size={12} color={colors.pending} />
        <Text style={[styles.save, styles.saveError]}>Not saved yet · retrying</Text>
      </View>
    )
  }
  if (save.savedAt) return <Text style={styles.save}>{savedAgo(save.savedAt, now)}</Text>
  return <Text style={styles.save}>Your answers save as you go</Text>
}

interface SectionStripProps {
  /** Current section id, or `review`. */
  current: string
  onJump: (sectionId: string) => void
}

/** Pinned under the header: where you are, the save state, and every section in a sheet. */
export function SectionStrip({ current, onJump }: SectionStripProps) {
  const { template, answers, completedSections } = useAssessment()
  const [open, setOpen] = useState(false)
  const index = template.sections.findIndex((section) => section.id === current)
  const title = template.sections[index]?.title ?? ''
  const sections = answerableSections(template)
  const done = sections.filter((section) => completedSections.has(section.id)).length
  const percent = Math.round((done / sections.length) * 100)

  const jump = (sectionId: string) => {
    setOpen(false)
    onJump(sectionId)
  }

  return (
    <View style={styles.strip}>
      <View style={styles.ring} accessibilityLabel={`${percent}% complete`}>
        <Text style={styles.ringText}>{`${percent}%`}</Text>
      </View>
      <View style={styles.where}>
        <Text style={styles.eyebrow}>{`Section ${index + 1} of ${template.sections.length}`}</Text>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <SaveStatus />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="All sections"
        onPress={() => setOpen(true)}
        hitSlop={8}
        style={({ pressed }) => [styles.listButton, pressed && styles.pressed]}
      >
        <ListChecks size={18} color={colors.teal} strokeWidth={1.8} />
      </Pressable>

      <BottomSheet visible={open} title="Your health assessment" onClose={() => setOpen(false)}>
        <ScrollView contentContainerStyle={styles.list}>
          {sections.map((section, i) => {
            const status = STATUS[reviewSection(section, answers, completedSections.has(section.id)).status]
            const active = section.id === current
            return (
              <Pressable
                key={section.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Section ${i + 1}, ${section.title}, ${status.label}`}
                onPress={() => jump(section.id)}
                style={({ pressed }) => [styles.row, active && styles.rowActive, pressed && styles.pressed]}
              >
                <View style={[styles.badge, status.tone === 'done' && styles.badgeDone]}>
                  {status.tone === 'done' ? (
                    <Check size={13} color={colors.textOnTeal} strokeWidth={2.5} />
                  ) : (
                    <Text style={styles.badgeText}>{i + 1}</Text>
                  )}
                </View>
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{section.title}</Text>
                  <View style={styles.rowStatus}>
                    {status.tone === 'warn' ? <CircleAlert size={12} color={colors.pending} /> : null}
                    {status.tone === 'todo' ? <CircleDashed size={12} color={colors.textMuted} /> : null}
                    <Text style={[styles.rowStatusText, status.tone === 'warn' && styles.warnText]}>{status.label}</Text>
                  </View>
                </View>
                <ChevronRight size={16} color={colors.textMuted} />
              </Pressable>
            )
          })}
          <Pressable
            accessibilityRole="button"
            onPress={() => jump(REVIEW_SECTION_ID)}
            style={({ pressed }) => [styles.row, current === REVIEW_SECTION_ID && styles.rowActive, pressed && styles.pressed]}
          >
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{template.sections.length}</Text>
            </View>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Review & Submit</Text>
              <Text style={styles.rowStatusText}>{`${done} of ${sections.length} sections ready`}</Text>
            </View>
            <ChevronRight size={16} color={colors.textMuted} />
          </Pressable>
        </ScrollView>
      </BottomSheet>
    </View>
  )
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[3],
    paddingHorizontal: space[5],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.ivorySoft,
  },
  ring: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.goldLight,
    borderRadius: 22,
    backgroundColor: colors.surface,
  },
  ringText: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
    color: colors.teal,
  },
  where: {
    flex: 1,
    gap: 1,
  },
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.goldHover,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 19,
    lineHeight: 24,
    color: colors.teal,
  },
  saveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  save: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textMuted,
  },
  saveError: {
    color: colors.pending,
  },
  listButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.7,
  },
  list: {
    gap: space[1],
    paddingHorizontal: space[3],
    paddingTop: space[3],
    paddingBottom: space[2],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 60,
    paddingHorizontal: space[3],
    borderRadius: radius.md,
  },
  rowActive: {
    backgroundColor: colors.tealTint,
  },
  badge: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: 14,
    backgroundColor: colors.surface,
  },
  badgeDone: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  badgeText: {
    fontFamily: fonts.sansBold,
    fontSize: 11,
    color: colors.teal,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.sm,
    color: colors.text,
  },
  rowStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
  },
  rowStatusText: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.textMuted,
  },
  warnText: {
    color: colors.pending,
  },
})
