import { PermissionsAndroid, Platform, type Permission } from 'react-native'

export interface MediaAccess {
  microphone: boolean
  camera: boolean
}

const { RECORD_AUDIO, CAMERA, BLUETOOTH_CONNECT, POST_NOTIFICATIONS } = PermissionsAndroid.PERMISSIONS
const GRANTED = PermissionsAndroid.RESULTS.GRANTED

/**
 * Asks for what a video consultation uses: the microphone (required), the camera (optional: the call can
 * be audio only), Bluetooth headsets (Android 12+) and the "consultation in progress" notification (Android 13+).
 */
export async function requestCallAccess(): Promise<MediaAccess> {
  if (Platform.OS !== 'android') return { microphone: false, camera: false }
  const wanted: Permission[] = [RECORD_AUDIO, CAMERA]
  if (Platform.Version >= 31) wanted.push(BLUETOOTH_CONNECT)
  if (Platform.Version >= 33) wanted.push(POST_NOTIFICATIONS)
  const results = await PermissionsAndroid.requestMultiple(wanted)
  return { microphone: results[RECORD_AUDIO] === GRANTED, camera: results[CAMERA] === GRANTED }
}

/** Asks for the camera again, e.g. when the guest turns it on after saying no at first. */
export async function requestCamera(): Promise<boolean> {
  if (Platform.OS !== 'android') return false
  return (await PermissionsAndroid.request(CAMERA)) === GRANTED
}
