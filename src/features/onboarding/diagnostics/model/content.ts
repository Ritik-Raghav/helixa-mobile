import {
  Activity,
  Droplet,
  Droplets,
  FlaskConical,
  Footprints,
  HeartPulse,
  Home,
  HousePlus,
  Link2,
  LineChart,
  Mail,
  Moon,
  PackageOpen,
  ShieldCheck,
  Thermometer,
  type LucideIcon,
} from 'lucide-react-native'
import type { CollectionMethod, TimeSlot } from './types'

/** Wording shared with the website (helix-frontend/.../diagnostics/model). */
export interface JourneyStep {
  icon: LucideIcon
  title: string
  text: string
}

export const JOURNEY: Record<CollectionMethod, readonly JourneyStep[]> = {
  self: [
    { icon: PackageOpen, title: 'Kit delivered', text: 'Sent to your address' },
    { icon: Droplet, title: 'Finger-prick sample', text: 'Taken at home, in minutes' },
    { icon: Mail, title: 'Posted back', text: 'Returned to the laboratory' },
    { icon: FlaskConical, title: 'Laboratory analysis', text: 'Processed by the laboratory' },
    { icon: ShieldCheck, title: 'Reviewed results', text: 'In your HELIXA record' },
  ],
  home_visit: [
    { icon: PackageOpen, title: 'Kit delivered', text: 'Sent to your address' },
    { icon: HousePlus, title: 'Phlebotomist visit', text: 'At a time that suits you' },
    { icon: Droplet, title: 'Sample collected', text: 'A gentle venous draw' },
    { icon: FlaskConical, title: 'Laboratory analysis', text: 'Processed by the laboratory' },
    { icon: ShieldCheck, title: 'Reviewed results', text: 'In your HELIXA record' },
  ],
}

export const COLLECTION_COPY: Record<
  CollectionMethod,
  { intro: string; addressTitle: string; addressHint: string; notesLabel: string; notesPlaceholder: string }
> = {
  self: {
    intro:
      'The laboratory sends a finger-prick kit to your door. You take a small sample at home and post it back, and your results come to your HELIXA record.',
    addressTitle: 'Delivery address',
    addressHint: 'Where the laboratory should send your kit.',
    notesLabel: 'Delivery notes',
    notesPlaceholder: 'e.g. Leave with the concierge on the ground floor',
  },
  home_visit: {
    intro:
      'The laboratory sends your kit and arranges a phlebotomist to collect your sample at home, at a time that suits you.',
    addressTitle: 'Collection address',
    addressHint: 'Where the phlebotomist should visit.',
    notesLabel: 'Access notes',
    notesPlaceholder: 'e.g. Ring the buzzer for the third floor',
  },
}

export const TIME_SLOT_OPTIONS: readonly { value: TimeSlot; label: string }[] = [
  { value: 'morning', label: 'Morning · 7–10 am' },
  { value: 'midday', label: 'Midday · 10 am–1 pm' },
  { value: 'afternoon', label: 'Afternoon · 1–4 pm' },
]

export const RING_NAME = 'HELIXA Monitoring Ring'

export const RING_MONITORS: readonly { icon: LucideIcon; label: string; text: string }[] = [
  { icon: Moon, label: 'Sleep', text: 'Duration and stages through the night' },
  { icon: Footprints, label: 'Activity', text: 'Steps, movement and active time' },
  { icon: HeartPulse, label: 'Resting heart rate', text: 'Measured regularly, day and night' },
  { icon: Activity, label: 'Heart rate variability', text: 'A marker of recovery and stress' },
  { icon: Droplets, label: 'Blood oxygen', text: 'Overnight oxygen saturation' },
  { icon: Thermometer, label: 'Skin temperature', text: 'Changes from your usual baseline' },
]

export const RING_JOURNEY: readonly JourneyStep[] = [
  { icon: PackageOpen, title: 'Dispatched', text: 'Sent by the HELIXA team' },
  { icon: Home, title: 'Delivered', text: 'To your chosen address' },
  { icon: Link2, title: 'Connected', text: 'Paired with your account' },
  { icon: LineChart, title: 'Your data', text: 'Trends in your HELIXA record' },
]

/** General fitting advice; vendor sizing details are still to be confirmed (PRD Q-13). */
export const SIZING_TIPS: readonly string[] = [
  'Choose the finger you would like to wear it on. Many people find the non-dominant hand most comfortable for day and night wear.',
  'The ring should feel snug, but still slide over your knuckle with a little resistance.',
  'Fingers are slightly larger in the evening and in warm weather, so that is a good time to check your fit.',
  'If you are between sizes or unsure, choose "I don\'t know my size". We send a sizing kit first, and your ring follows once you have told us your size.',
]
