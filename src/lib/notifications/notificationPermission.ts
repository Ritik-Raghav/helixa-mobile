import { PermissionsAndroid, Platform } from 'react-native'

export type NotificationPermission = 'granted' | 'denied' | 'blocked'

/** Android 13+ asks the guest before an app may show notifications; older versions allow them by default. */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (Platform.OS !== 'android' || Platform.Version < 33) return 'granted'
  const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS).catch(
    () => PermissionsAndroid.RESULTS.DENIED,
  )
  if (result === PermissionsAndroid.RESULTS.GRANTED) return 'granted'
  return result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN ? 'blocked' : 'denied'
}
