import type { NavigationProp } from '@react-navigation/native'
import type { RootStackParamList } from '../../../navigation/types'

type Navigation = NavigationProp<RootStackParamList>

const PROGRAMME_SLUGS = ['cellular-advantage', 'sacred-vitality'] as const

/**
 * Opens the app screen for a notification's website path (e.g. `/consultations/:id`). Returns false when the
 * app has no screen for it, so the caller can leave the guest where they are.
 */
export function openDeepLink(navigation: Navigation, path: string): boolean {
  const [section, first, second] = path.split('?')[0].split('/').filter(Boolean).map(decodeURIComponent)
  switch (section) {
    case 'dashboard':
      navigation.navigate('Home')
      return true
    case 'consultations':
      if (first && first !== 'book') navigation.navigate('Consultation', { id: first })
      else navigation.navigate('Consultations')
      return true
    case 'messages':
      if (first && first !== 'notifications') navigation.navigate('Conversation', { threadId: first })
      else navigation.navigate('Messages', first === 'notifications' ? { tab: 'notifications' } : undefined)
      return true
    case 'results':
      if (first) navigation.navigate('Report', { reportId: first })
      else navigation.navigate('Results')
      return true
    case 'orders':
      if (first === 'blood-test' && second) navigation.navigate('BloodTestTracking', { orderId: second })
      else if (first === 'ring' && second) navigation.navigate('RingTracking', { orderId: second })
      else navigation.navigate('Orders')
      return true
    case 'schedule':
      if (first) navigation.navigate('ScheduleItem', { id: first })
      else navigation.navigate('Schedule')
      return true
    case 'programmes': {
      const slug = PROGRAMME_SLUGS.find((item) => item === first)
      if (first === 'plan') navigation.navigate('Plan')
      else if (slug) navigation.navigate('Programme', { slug })
      else navigation.navigate('Programmes')
      return true
    }
    default:
      return false
  }
}
