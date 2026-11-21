import {
  BookOpen,
  CalendarDays,
  HeartPulse,
  House,
  Microscope,
  Pill,
  Ship,
  Sprout,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react-native'
import { ApiError } from '../../../../lib/api/client'
import type { GuestRoute } from '../../../auth/model/types'

/** G04 content, the same as the website. Both routes include both programmes (BR-02). No prices. */
export interface RouteOption {
  value: GuestRoute
  title: string
  shortTitle: string
  eyebrow: string
  tagline: string
  description: string
  Icon: LucideIcon
  inclusions: readonly string[]
}

export const ROUTE_OPTIONS: readonly RouteOption[] = [
  {
    value: 'voyage',
    title: 'Voyage Guest',
    shortTitle: 'Voyage',
    eyebrow: 'The complete experience',
    tagline: 'Comprehensive care',
    description: 'Continuing to the HELIXA voyage. Full package included.',
    Icon: Ship,
    inclusions: [
      'Pre-voyage diagnostics (blood test, scan, ring)',
      'Onboard diagnostics and consultations',
      'Personal Health Blueprint™',
      '12 months post-voyage monitoring',
      'Both Cellular Advantage™ and Sacred Vitality™ included',
    ],
  },
  {
    value: 'non-voyage',
    title: 'Non-Voyage Guest',
    shortTitle: 'Non-Voyage',
    eyebrow: 'Care from home',
    tagline: 'Monthly membership',
    description: 'Not continuing to the voyage. Monthly membership.',
    Icon: House,
    inclusions: [
      'Diagnostics (blood test, scan, ring)',
      'Video consultations',
      'Both Cellular Advantage™ and Sacred Vitality™ included',
      'Monthly membership for continuing care',
    ],
  },
]

export type ComparisonValue = { kind: 'included'; label?: string } | { kind: 'absent' } | { kind: 'note'; label: string }

export interface ComparisonRow {
  feature: string
  Icon: LucideIcon
  values: Record<GuestRoute, ComparisonValue>
}

const included = (label?: string): ComparisonValue => ({ kind: 'included', label })
const absent: ComparisonValue = { kind: 'absent' }
const separately: ComparisonValue = { kind: 'note', label: 'Charged separately' }

export const COMPARISON_ROWS: readonly ComparisonRow[] = [
  { feature: 'Diagnostics (blood test, scan, ring)', Icon: Microscope, values: { voyage: included(), 'non-voyage': included() } },
  { feature: 'Onboard diagnostics', Icon: Stethoscope, values: { voyage: included(), 'non-voyage': absent } },
  { feature: 'Personal Health Blueprint™', Icon: BookOpen, values: { voyage: included(), 'non-voyage': absent } },
  { feature: 'Post-voyage monitoring', Icon: HeartPulse, values: { voyage: included('12 months'), 'non-voyage': absent } },
  { feature: 'Monthly membership', Icon: CalendarDays, values: { voyage: absent, 'non-voyage': included() } },
  {
    feature: 'Cellular Advantage™ and Sacred Vitality™',
    Icon: Sprout,
    values: { voyage: included('Both'), 'non-voyage': included('Both') },
  },
  { feature: 'Medication', Icon: Pill, values: { voyage: separately, 'non-voyage': separately } },
]

export function describeRouteError(error: unknown): string {
  if (!(error instanceof ApiError) || error.kind !== 'http') {
    return "We couldn't reach HELIXA. Please check your connection and try again."
  }
  if (error.status === 401) return 'Your session has ended. Please sign in again to continue.'
  if (error.code === 'ROUTE_LOCKED') return 'Your route is confirmed. Changes can be requested from your profile.'
  return 'Something went wrong while saving your route. Please try again.'
}
