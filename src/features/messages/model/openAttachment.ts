import { Linking } from 'react-native'
import { API_BASE_URL } from '../../../config/env'
import { getAttachmentLink } from '../api/messagesApi'

/** Opens a file in the phone's viewer through a short-lived link (the viewer can't send the session token). */
export async function openAttachment(id: string) {
  const { path } = await getAttachmentLink(id)
  await Linking.openURL(`${API_BASE_URL}${path}`)
}
