export type ScheduleGroup = 'diagnostic' | 'consultation' | 'therapy' | 'reminder' | 'voyage' | 'excursion'
export type ScheduleView = 'agenda' | 'day'

export interface ScheduleItem {
  id: string
  group: ScheduleGroup
  /** Appointment category, lower-cased, e.g. "phlebotomy", "consultation". */
  category: string
  title: string
  startsAt: string
  endsAt: string
  timezone: string
  /** Appointment status, lower-cased, e.g. "confirmed", "missed". */
  status: string
  locationName: string | null
  programme: 'CELLULAR_ADVANTAGE' | 'SACRED_VITALITY' | null
  practitionerName: string | null
  hasPreparation: boolean
  /** Changed by HELIXA or a provider and not yet acknowledged (G40). */
  changed: boolean
  link: { kind: 'consultation' | 'bloodTest'; id: string } | null
}

export interface Schedule {
  items: ScheduleItem[]
  pendingChanges: number
}

export interface ScheduleChange {
  id: string
  previousStartsAt: string
  newStartsAt: string
  previousLocation: string | null
  newLocation: string | null
  reason: string | null
  changedAt: string
}

export interface ScheduleDetail extends ScheduleItem {
  description: string | null
  location: { name: string | null; address: string | null; meetingPoint: string | null }
  responsibleTeam: string | null
  assignee: { name: string; phone: string | null } | null
  preparation: string[]
  included: boolean
  price: { minor: number; currency: string } | null
  reference: string | null
  changes: ScheduleChange[]
}
