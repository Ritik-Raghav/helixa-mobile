import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Check, Stethoscope } from 'lucide-react-native'
import { Checkbox } from '../../../components/ui/Checkbox'
import { colors, fonts, space, text } from '../../../theme/tokens'
import { formatDate, PROGRAMME_LOOK } from '../model/content'
import type { PlanTask } from '../model/types'

interface TaskListProps {
  tasks: PlanTask[]
  /** Ticking only on My plan; elsewhere the list is read-only. */
  onToggle?: (task: PlanTask, done: boolean) => void
  savingId?: string | null
}

/** Plan checklist (G33): the guest ticks their own tasks; clinical ones are completed by the HELIXA team. */
export function TaskList({ tasks, onToggle, savingId }: TaskListProps) {
  return (
    <View style={styles.list}>
      {tasks.map((task) => {
        const done = Boolean(task.completedAt)
        const meta = [task.programme ? PROGRAMME_LOOK[task.programme].title : null, task.dueAt ? `by ${formatDate(task.dueAt)}` : null]
          .filter(Boolean)
          .join(' · ')
        const tickable = Boolean(onToggle) && !task.isClinical
        return (
          <View key={task.id} style={[styles.task, savingId === task.id && styles.saving]}>
            {tickable ? (
              <Checkbox checked={done} label={task.title} onChange={(checked) => onToggle?.(task, checked)} labelStyle={done ? styles.doneText : undefined} />
            ) : (
              <View style={styles.row}>
                <View style={[styles.mark, task.isClinical && styles.clinical, done && styles.markDone]}>
                  {done ? <Check size={12} color={colors.surface} strokeWidth={2.6} /> : task.isClinical ? <Stethoscope size={12} color={colors.gold} strokeWidth={1.8} /> : null}
                </View>
                <Text style={[styles.title, done && styles.doneText]}>{task.title}</Text>
              </View>
            )}
            {meta || task.isClinical ? (
              <Text style={styles.meta}>{task.isClinical ? `Your HELIXA team completes this${meta ? ` · ${meta}` : ''}` : meta}</Text>
            ) : null}
            {task.description ? <Text style={styles.description}>{task.description}</Text> : null}
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  list: {
    gap: space[4],
  },
  task: {
    gap: 3,
  },
  saving: {
    opacity: 0.6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
  },
  mark: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 11,
  },
  clinical: {
    borderColor: colors.goldLight,
  },
  markDone: {
    borderColor: colors.teal,
    backgroundColor: colors.teal,
  },
  title: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: text.md,
    lineHeight: 22,
    color: colors.text,
  },
  doneText: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  meta: {
    marginLeft: 34,
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textMuted,
  },
  description: {
    marginLeft: 34,
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.textSecondary,
  },
})
