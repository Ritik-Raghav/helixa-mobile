import type { PractitionerChoice, PractitionerProfile, PractitionerRef } from './types'

export type ChoiceOption =
  | { kind: 'auto'; value: 'auto' }
  | { kind: 'another'; value: 'another' }
  | { kind: 'person'; value: string; practitioner: PractitionerProfile; tag?: string }

export interface ChoiceSetup {
  options: ChoiceOption[]
  initial: PractitionerChoice
  /** The practitioner the guest saw last (follow-up) or is booked with (reschedule), when still bookable. */
  pinned: PractitionerProfile | null
  /** Set when last time's practitioner no longer takes bookings. */
  unavailable: PractitionerRef | null
}

interface SetupInput {
  mode: 'book' | 'reschedule'
  /** Bookable practitioners of this programme. */
  team: PractitionerProfile[]
  /** Book: the practitioner of the latest completed consultation. Reschedule: the one it's booked with. */
  anchor: PractitionerRef | null
  /** From the link the guest followed (`?practitioner=`). */
  requested: string | null
}

/**
 * The options for "who would you like to see?" and which one starts selected.
 * Follow-ups put last time's practitioner first ("see them again") with "someone new" next to it;
 * a reschedule keeps the current practitioner unless the guest picks another.
 */
export function choiceSetup({ mode, team, anchor, requested }: SetupInput): ChoiceSetup {
  const pinned = anchor ? (team.find((practitioner) => practitioner.id === anchor.id) ?? null) : null
  const others = team.filter((practitioner) => practitioner.id !== pinned?.id)
  const person = (practitioner: PractitionerProfile, tag?: string): ChoiceOption => ({
    kind: 'person',
    value: practitioner.id,
    practitioner,
    tag,
  })

  const options: ChoiceOption[] = []
  if (pinned) options.push(person(pinned, mode === 'book' ? 'Your last consultation' : 'Booked now'))
  if (pinned && mode === 'book' && others.length > 0) options.push({ kind: 'another', value: 'another' })
  if (!(pinned && mode === 'book') && team.length > 1) options.push({ kind: 'auto', value: 'auto' })
  options.push(...others.map((practitioner) => person(practitioner)))

  const offered = (value: string | null) => Boolean(value && options.some((option) => option.value === value))
  const fallback = options[0]?.value ?? 'auto'

  return {
    options,
    initial: offered(requested) ? (requested as PractitionerChoice) : fallback,
    pinned,
    unavailable: anchor && !pinned && mode === 'book' ? anchor : null,
  }
}

export interface FollowUpChoice {
  /** Last time's practitioner, still taking bookings. */
  again: PractitionerProfile
  /** Whether anyone else in the programme takes bookings ("someone new"). */
  others: boolean
}

/** "See them again or someone new", when last time's practitioner still takes bookings. */
export function followUpChoice(team: PractitionerProfile[], previous: PractitionerRef | null | undefined): FollowUpChoice | null {
  const again = previous ? team.find((practitioner) => practitioner.id === previous.id) : undefined
  return again ? { again, others: team.some((practitioner) => practitioner.id !== again.id) } : null
}

/** The bookable practitioners of one programme, from the published directory. */
export const bookableTeam = (directory: PractitionerProfile[], programme: string) =>
  directory.filter((practitioner) => practitioner.programme === programme && practitioner.bookable)
