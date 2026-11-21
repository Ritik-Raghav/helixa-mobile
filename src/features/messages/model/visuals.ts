import {
  Bell,
  CalendarDays,
  CreditCard,
  FileText,
  FlaskConical,
  Headset,
  MessageSquare,
  Pill,
  ShieldAlert,
  Ship,
  Sprout,
  Stethoscope,
  Truck,
  UserRound,
  Users,
  Watch,
  type LucideIcon,
} from 'lucide-react-native'
import { colors } from '../../../theme/tokens'
import type { NotificationCategory, TopicKey } from './types'

export const TOPIC_ICONS: Record<TopicKey, LucideIcon> = {
  CARE_TEAM: Users,
  MEDICAL_DOCTOR: Stethoscope,
  AYURVEDIC_PRACTITIONER: Sprout,
  VOYAGE_SUPPORT: Ship,
  BILLING: CreditCard,
  GENERAL: Headset,
}

/** Programme colours only on programme topics (DESIGN-SYSTEM §3); everything else is teal on ivory. */
export const TOPIC_LOOK: Record<TopicKey, { bg: string; fg: string; border: string }> = {
  CARE_TEAM: { bg: colors.ivorySoft, fg: colors.teal, border: colors.border },
  MEDICAL_DOCTOR: { bg: colors.sageBg, fg: colors.sageInk, border: colors.sageBorder },
  AYURVEDIC_PRACTITIONER: { bg: colors.roseBg, fg: colors.roseInk, border: colors.roseBorder },
  VOYAGE_SUPPORT: { bg: colors.ivorySoft, fg: colors.teal, border: colors.border },
  BILLING: { bg: colors.ivorySoft, fg: colors.teal, border: colors.border },
  GENERAL: { bg: colors.ivorySoft, fg: colors.teal, border: colors.border },
}

export const CATEGORY_ICONS: Record<NotificationCategory, LucideIcon> = {
  ACCOUNT: UserRound,
  APPOINTMENTS: CalendarDays,
  ORDERS: Truck,
  RESULTS: FileText,
  FINDINGS: ShieldAlert,
  MESSAGES: MessageSquare,
  MEDICATION: Pill,
  SCHEDULE_CHANGES: CalendarDays,
  RING: Watch,
  BILLING: CreditCard,
  CONSENT: FlaskConical,
  MARKETING: Bell,
}

export const CATEGORY_LABELS: Record<NotificationCategory, string> = {
  ACCOUNT: 'Account',
  APPOINTMENTS: 'Appointments',
  ORDERS: 'Orders',
  RESULTS: 'Results',
  FINDINGS: 'Important',
  MESSAGES: 'Messages',
  MEDICATION: 'Medication',
  SCHEDULE_CHANGES: 'Schedule',
  RING: 'Monitoring ring',
  BILLING: 'Billing',
  CONSENT: 'Consent',
  MARKETING: 'News',
}

export const REPLY_TIME = 'Typical reply within 1 working day.'
