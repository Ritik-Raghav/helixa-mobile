import * as Keychain from 'react-native-keychain'

const SERVICE = 'com.helixa.app.session'

/** The session token lives in the Android Keystore / iOS Keychain, never in plain storage. */
export async function readToken(): Promise<string | null> {
  try {
    const entry = await Keychain.getGenericPassword({ service: SERVICE })
    return entry ? entry.password : null
  } catch {
    return null
  }
}

export async function saveToken(token: string) {
  await Keychain.setGenericPassword('session', token, {
    service: SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  })
}

export async function clearToken() {
  await Keychain.resetGenericPassword({ service: SERVICE }).catch(() => false)
}
