import type { CodegenTypes, TurboModule } from 'react-native'
import { TurboModuleRegistry } from 'react-native'

/**
 * What the native call reports. `type` is one of:
 * - `started` (the call is connected; `reconnecting` is true after a dropped connection came back),
 * - `reconnecting`, `poorConnection`, `connectionRecovered`,
 * - `stopped` (`reason`: `ended` by the practitioner, `elsewhere` when joined from another device, `failed`),
 * - `remotePresence` (`active`: the practitioner is in the call),
 * - `remoteVideo` / `localVideo` (`active`: that camera is showing),
 * - `cameraUnavailable` (the camera couldn't start; the call carries on with audio).
 */
export type VideoCallEvent = {
  type: string
  active?: boolean
  reconnecting?: boolean
  reason?: string
}

export interface Spec extends TurboModule {
  /** Joins the Amazon Chime SDK meeting. Resolves once audio is connected. `remotePrefix` marks the other side's attendees. */
  join(meetingJson: string, attendeeJson: string, remotePrefix: string): Promise<void>
  leave(): void
  setMuted(muted: boolean): void
  startCamera(): void
  stopCamera(): void
  switchCamera(): void
  readonly onEvent: CodegenTypes.EventEmitter<VideoCallEvent>
}

/** Null where the native video module isn't built in (the app has it on Android only so far). */
export default TurboModuleRegistry.get<Spec>('HelixaVideo')
