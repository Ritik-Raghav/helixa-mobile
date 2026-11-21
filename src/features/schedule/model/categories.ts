import { colors } from '../../../theme/tokens'
import type { ChipTone } from '../../dashboard/model/statusCopy'
import type { ScheduleGroup, ScheduleItem } from './types'

export const GROUP_LABELS: Record<ScheduleGroup, string> = {
  diagnostic: 'Diagnostic',
  consultation: 'Consultation',
  therapy: 'Therapy',
  reminder: 'Reminder',
  voyage: 'Voyage',
  excursion: 'Excursion',
}

/** Voyage and Excursion only on the Voyage route (PRD G37). */
export const groupsFor = (route: 'voyage' | 'non-voyage' | null): ScheduleGroup[] =>
  route === 'voyage'
    ? ['diagnostic', 'consultation', 'therapy', 'voyage', 'excursion', 'reminder']
    : ['diagnostic', 'consultation', 'therapy', 'reminder']

const TONES = {
  teal: { rule: colors.teal, tint: colors.tealTint, ink: colors.teal },
  sage: { rule: colors.sage, tint: colors.sageBg, ink: colors.sageInk },
  rose: { rule: colors.rose, tint: colors.roseBg, ink: colors.roseInk },
  gold: { rule: colors.gold, tint: colors.goldTint, ink: colors.goldHover },
  neutral: { rule: colors.textMuted, tint: colors.neutralBg, ink: colors.textSecondary },
}

/** Colour key (website `tone.module.css`): diagnostic teal, consultations in their programme colour, therapy rose, voyage gold. */
export function toneOf(item: Pick<ScheduleItem, 'group' | 'programme'>) {
  if (item.group === 'consultation') return item.programme === 'SACRED_VITALITY' ? TONES.rose : TONES.sage
  if (item.group === 'diagnostic') return TONES.teal
  if (item.group === 'therapy') return TONES.rose
  if (item.group === 'voyage' || item.group === 'excursion') return TONES.gold
  return TONES.neutral
}


export const groupTone = (group: ScheduleGroup) => toneOf({ group, programme: null })

const STATUS: Record<string, { label: string; tone: ChipTone }> = {
  requested: { label: 'Requested', tone: 'pending' },
  pending: { label: 'Pending', tone: 'pending' },
  confirmed: { label: 'Confirmed', tone: 'success' },
  en_route: { label: 'On the way', tone: 'gold' },
  in_progress: { label: 'In progress', tone: 'gold' },
  completed: { label: 'Completed', tone: 'neutral' },
  missed: { label: 'Missed', tone: 'pending' },
  reschedule_requested: { label: 'Change requested', tone: 'pending' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
}

export const statusOf = (status: string) => STATUS[status] ?? { label: status.replace(/_/g, ' '), tone: 'neutral' as ChipTone }

/** Missed, completed and past items are shown quieter. */
export const isQuiet = (item: Pick<ScheduleItem, 'status' | 'endsAt'>, now: number) =>
  item.status === 'missed' || item.status === 'completed' || new Date(item.endsAt).getTime() < now
