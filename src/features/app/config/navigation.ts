import { CalendarDays, FileText, House, MessageSquare, Package, Sprout, UserRound, Video, Watch, type LucideIcon } from 'lucide-react-native'

export type SectionKey = 'home' | 'schedule' | 'results' | 'programmes' | 'orders' | 'consultations' | 'ring' | 'messages' | 'profile'

export interface NavItem {
  key: SectionKey
  label: string
  icon: LucideIcon
}

/** Primary sections (PRD §7.1), the same as the website's bottom bar. */
export const PRIMARY_NAV: readonly NavItem[] = [
  { key: 'home', label: 'Home', icon: House },
  { key: 'schedule', label: 'Schedule', icon: CalendarDays },
  { key: 'results', label: 'Results', icon: FileText },
  { key: 'programmes', label: 'Programmes', icon: Sprout },
]

/** Everything else, under "More". */
export const SECONDARY_NAV: readonly NavItem[] = [
  { key: 'orders', label: 'Orders', icon: Package },
  { key: 'consultations', label: 'Consultations', icon: Video },
  { key: 'ring', label: 'Monitoring ring', icon: Watch },
  { key: 'messages', label: 'Messages', icon: MessageSquare },
  { key: 'profile', label: 'Profile', icon: UserRound },
]

/** Sections with their own screen; every other section opens the "coming soon" Section screen. */
export const SECTION_SCREENS = {
  home: 'Home',
  results: 'Results',
  schedule: 'Schedule',
  programmes: 'Programmes',
  orders: 'Orders',
  consultations: 'Consultations',
  messages: 'Messages',
  profile: 'Profile',
} as const
export type BuiltSection = keyof typeof SECTION_SCREENS

export const isBuilt = (key: SectionKey): key is BuiltSection => key in SECTION_SCREENS

export const navItem = (key: SectionKey) => [...PRIMARY_NAV, ...SECONDARY_NAV].find((item) => item.key === key) ?? PRIMARY_NAV[0]

export const routeLabel = (route: 'voyage' | 'non-voyage' | null) =>
  route === 'voyage' ? 'Voyage guest' : route === 'non-voyage' ? 'Non-Voyage guest' : null
