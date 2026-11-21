import type { PractitionerProfile, ProgrammeCode } from './types'

export const PROGRAMME_ORDER: readonly ProgrammeCode[] = ['CELLULAR_ADVANTAGE', 'SACRED_VITALITY']

/** Published practitioners per programme: those taking bookings first, then by name. */
export function directoryByProgramme(directory: PractitionerProfile[]) {
  return PROGRAMME_ORDER.map((programme) => ({
    programme,
    practitioners: directory
      .filter((practitioner) => practitioner.programme === programme)
      .sort((a, b) => Number(b.bookable) - Number(a.bookable) || a.name.localeCompare(b.name)),
  })).filter((group) => group.practitioners.length > 0)
}

/** "Metabolic health · Sleep · +2" for a one-line summary. */
export function specialtiesLine(specialties: string[], shown = 2) {
  const extra = specialties.length - shown
  return [...specialties.slice(0, shown), ...(extra > 0 ? [`+${extra}`] : [])].join(' · ')
}
