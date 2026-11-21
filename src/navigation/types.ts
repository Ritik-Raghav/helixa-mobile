import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import type { BuiltSection, SectionKey } from '../features/app/config/navigation'
import type { TopicKey } from '../features/messages/model/types'
import type { AddressKind } from '../features/profile/model/types'

export type RootStackParamList = {
  SignIn: undefined
  CreateAccount: undefined
  Route: undefined
  Consent: undefined
  Assessment: undefined
  Diagnostics: undefined
  Payment: undefined
  Onboarding: undefined
  Home: undefined
  BloodTestTracking: { orderId: string }
  Orders: undefined
  Consultations: undefined
  Consultation: { id: string; notice?: 'booked' | 'rescheduled' }
  /** The video call for one consultation (Amazon Chime SDK). */
  VideoVisit: { id: string }
  /** `practitioner`: preselect a practitioner's id, or "another" (anyone but last time's). */
  /** A published practitioner's profile, with "Book with …". */
  Practitioner: { id: string }
  BookConsultation: { programme?: 'CELLULAR_ADVANTAGE' | 'SACRED_VITALITY'; consultationId?: string; practitioner?: string }
  RingTracking: { orderId: string }
  /** G46: conversations, or the notifications tab. */
  Messages: { tab?: 'conversations' | 'notifications' } | undefined
  Conversation: { threadId: string }
  NewMessage: { topic?: TopicKey } | undefined
  /** G47: account, preferences, privacy and security. */
  Profile: undefined
  PersonalDetails: undefined
  EditContact: { field: 'email' | 'phone' }
  Address: { type: AddressKind }
  Security: undefined
  Privacy: undefined
  RouteChange: undefined
  CloseAccount: undefined
  Results: undefined
  Schedule: undefined
  Programmes: undefined
  Programme: { slug: 'cellular-advantage' | 'sacred-vitality' }
  Plan: undefined
  ScheduleItem: { id: string }
  Report: { reportId: string }
  /** A section of the signed-in app that isn't built yet. */
  Section: { key: Exclude<SectionKey, BuiltSection> }
}

export type RootScreenProps<Screen extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, Screen>
