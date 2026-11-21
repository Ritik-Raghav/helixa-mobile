import NativeHelixaVideo, { type VideoCallEvent } from '../../../native/NativeHelixaVideo'
import type { VideoCredentials } from '../model/types'

/** The other side's attendees are recognised by this prefix of their external user id, never by name. */
const PRACTITIONER_PREFIX = 'practitioner-'
const JOIN_TIMEOUT_MS = 25_000

export type CallEvent =
  /** Connected; `reconnecting` is true when a dropped connection came back. */
  | { type: 'started'; reconnecting: boolean }
  | { type: 'reconnecting' }
  | { type: 'poorConnection' }
  | { type: 'connectionRecovered' }
  /** The call is over: `ended` by the practitioner, `elsewhere` when joined from another device, `failed` otherwise. */
  | { type: 'stopped'; reason: 'ended' | 'elsewhere' | 'failed' }
  | { type: 'practitionerPresence'; here: boolean }
  /** Whether the practitioner's or the guest's own camera is showing. */
  | { type: 'remoteVideo'; showing: boolean }
  | { type: 'localVideo'; showing: boolean }
  | { type: 'cameraUnavailable' }

/** What the visit screen needs from a call: the real Amazon Chime SDK meeting, or the development stand-in. */
export interface VideoCall {
  /** False in development mode, where nothing connects. */
  readonly live: boolean
  join(): Promise<void>
  setMuted(muted: boolean): void
  setCamera(on: boolean): void
  switchCamera(): void
  on(listener: (event: CallEvent) => void): () => void
  leave(): void
}

const STOP_REASONS = ['ended', 'elsewhere', 'failed'] as const

function toCallEvent(event: VideoCallEvent): CallEvent | null {
  switch (event.type) {
    case 'started':
      return { type: 'started', reconnecting: Boolean(event.reconnecting) }
    case 'reconnecting':
    case 'poorConnection':
    case 'connectionRecovered':
    case 'cameraUnavailable':
      return { type: event.type }
    case 'stopped':
      return { type: 'stopped', reason: STOP_REASONS.find((reason) => reason === event.reason) ?? 'failed' }
    case 'remotePresence':
      return { type: 'practitionerPresence', here: Boolean(event.active) }
    case 'remoteVideo':
    case 'localVideo':
      return { type: event.type, showing: Boolean(event.active) }
    default:
      return null
  }
}

/** True when this build can place video calls (the native module is present). */
export const videoSupported = NativeHelixaVideo !== null

/** Development stand-in: keeps the guest in the waiting room. No media leaves the phone. */
function createTestCall(): VideoCall {
  return {
    live: false,
    join: () => Promise.resolve(),
    setMuted: () => undefined,
    setCamera: () => undefined,
    switchCamera: () => undefined,
    on: () => () => undefined,
    leave: () => undefined,
  }
}

function createChimeCall(credentials: Extract<VideoCredentials, { provider: 'chime' }>): VideoCall {
  const native = NativeHelixaVideo
  if (!native) throw new Error('Video calls are not available in this version of the app.')
  const listeners = new Set<(event: CallEvent) => void>()
  let left = false
  const subscription = native.onEvent((raw) => {
    const event = toCallEvent(raw)
    if (event) listeners.forEach((listener) => listener(event))
  })

  return {
    live: true,

    async join() {
      let timer: ReturnType<typeof setTimeout> | undefined
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('The call took too long to connect.')), JOIN_TIMEOUT_MS)
      })
      try {
        await Promise.race([
          native.join(JSON.stringify(credentials.meeting), JSON.stringify(credentials.attendee), PRACTITIONER_PREFIX),
          timeout,
        ])
      } catch (error) {
        native.leave()
        throw error
      } finally {
        clearTimeout(timer)
      }
    },

    setMuted: (muted) => native.setMuted(muted),

    setCamera(on) {
      if (on) native.startCamera()
      else native.stopCamera()
    },

    switchCamera: () => native.switchCamera(),

    on(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    leave() {
      if (left) return
      left = true
      listeners.clear()
      subscription.remove()
      native.leave()
    },
  }
}

export function createVideoCall(credentials: VideoCredentials): VideoCall {
  return credentials.provider === 'chime' ? createChimeCall(credentials) : createTestCall()
}
