import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'
import { ApiError } from '../../../lib/api/client'
import { getConsultation, joinConsultation } from '../api/consultationsApi'
import type { ConsultationDetail } from '../model/types'
import { requestCallAccess, requestCamera } from '../video/permissions'
import { createVideoCall, videoSupported, type VideoCall } from '../video/videoCall'

export type VisitPhase =
  | { kind: 'joining' }
  /** The microphone isn't allowed, so the guest can't be heard. */
  | { kind: 'microphone' }
  | { kind: 'blocked'; message: string }
  /** No connection, or the call dropped and didn't come back. */
  | { kind: 'connection' }
  | { kind: 'waiting' }
  | { kind: 'live' }
  | { kind: 'ended' }

export type CameraProblem = 'denied' | 'unavailable' | null

const STATUS_POLL_MS = 5_000

function joinFailure(failure: unknown): VisitPhase {
  if (failure instanceof ApiError) {
    if (failure.kind !== 'http') return { kind: 'connection' }
    if (failure.status === 404) return { kind: 'blocked', message: "We couldn't find that consultation." }
    if (failure.status === 409) return { kind: 'blocked', message: failure.message }
  }
  return { kind: 'connection' }
}

/**
 * G28 video visit on the phone: asks for the microphone and camera, joins the consultation (waiting room),
 * connects the call and follows it until the practitioner ends it. Leaving the screen leaves the call.
 */
export function useVideoVisit(consultationId: string) {
  const [phase, setPhase] = useState<VisitPhase>({ kind: 'joining' })
  const [consultation, setConsultation] = useState<ConsultationDetail | null>(null)
  const [live, setLive] = useState(true)
  const [micOn, setMicOn] = useState(true)
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraProblem, setCameraProblem] = useState<CameraProblem>(null)
  const [network, setNetwork] = useState<'ok' | 'reconnecting' | 'poor'>('ok')
  const [remoteVideo, setRemoteVideo] = useState(false)
  const [localVideo, setLocalVideo] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const callRef = useRef<VideoCall | null>(null)
  const micOnRef = useRef(true)

  useEffect(() => {
    let cancelled = false
    let unsubscribe: (() => void) | undefined

    const start = async () => {
      setPhase({ kind: 'joining' })
      setNetwork('ok')
      setRemoteVideo(false)
      setLocalVideo(false)
      setCameraProblem(null)

      if (!videoSupported) {
        setPhase({ kind: 'blocked', message: 'Video consultations need the latest version of the HELIXA app.' })
        return
      }

      const access = await requestCallAccess()
      if (cancelled) return
      if (!access.microphone) {
        setPhase({ kind: 'microphone' })
        return
      }

      let joined
      try {
        joined = await joinConsultation(consultationId)
      } catch (failure) {
        if (!cancelled) setPhase(joinFailure(failure))
        return
      }
      if (cancelled) return
      setConsultation(joined.consultation)

      let call: VideoCall
      try {
        call = createVideoCall(joined.video)
      } catch {
        setPhase({ kind: 'blocked', message: 'Video consultations need the latest version of the HELIXA app.' })
        return
      }
      callRef.current = call
      setLive(call.live)
      let practitionerHere = false
      let ready = false

      unsubscribe = call.on((event) => {
        switch (event.type) {
          case 'practitionerPresence':
            practitionerHere = event.here
            if (ready) setPhase({ kind: event.here ? 'live' : 'waiting' })
            break
          case 'stopped':
            if (event.reason === 'ended') setPhase({ kind: 'ended' })
            else if (event.reason === 'elsewhere') {
              setPhase({
                kind: 'blocked',
                message: 'Your consultation is now open on another device. Join again here to continue on this phone.',
              })
            } else setPhase({ kind: 'connection' })
            break
          case 'reconnecting':
            setNetwork('reconnecting')
            break
          case 'started':
            if (event.reconnecting) setNetwork('ok')
            break
          case 'connectionRecovered':
            setNetwork('ok')
            break
          case 'poorConnection':
            setNetwork('poor')
            break
          case 'remoteVideo':
            setRemoteVideo(event.showing)
            break
          case 'localVideo':
            setLocalVideo(event.showing)
            break
          case 'cameraUnavailable':
            setCameraProblem('unavailable')
            setCameraOn(false)
            break
        }
      })

      try {
        await call.join()
      } catch (failure) {
        console.warn('[video] could not connect', failure)
        if (!cancelled) setPhase({ kind: 'connection' })
        return
      }
      if (cancelled) return

      call.setMuted(!micOnRef.current)
      if (access.camera) {
        call.setCamera(true)
        setCameraOn(true)
      } else {
        setCameraProblem('denied')
        setCameraOn(false)
      }
      ready = true
      setPhase({ kind: practitionerHere ? 'live' : 'waiting' })
    }

    start().catch((failure: unknown) => {
      console.warn('[video] visit could not start', failure)
      if (!cancelled) setPhase({ kind: 'connection' })
    })
    return () => {
      cancelled = true
      unsubscribe?.()
      callRef.current?.leave()
      callRef.current = null
    }
  }, [consultationId, attempt])

  // The call is over: release the microphone and camera straight away.
  useEffect(() => {
    if (phase.kind === 'ended' || phase.kind === 'blocked' || phase.kind === 'connection') {
      callRef.current?.leave()
      callRef.current = null
    }
  }, [phase.kind])

  // Keep the status current (practitioner delayed, started, completed) while the guest waits or talks.
  useEffect(() => {
    if (phase.kind !== 'waiting' && phase.kind !== 'live') return
    const check = () =>
      getConsultation(consultationId)
        .then((latest) => {
          setConsultation(latest)
          if (latest.status === 'COMPLETED') setPhase({ kind: 'ended' })
          if (latest.status === 'MISSED' || latest.status === 'CANCELLED') {
            setPhase({ kind: 'blocked', message: 'This consultation is no longer open.' })
          }
        })
        .catch(() => undefined)
    const timer = setInterval(check, STATUS_POLL_MS)
    // Returning to the app: check at once rather than waiting for the next tick.
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') check()
    })
    return () => {
      clearInterval(timer)
      appState.remove()
    }
  }, [phase.kind, consultationId])

  const toggleMic = useCallback(() => {
    const next = !micOnRef.current
    micOnRef.current = next
    callRef.current?.setMuted(!next)
    setMicOn(next)
  }, [])

  const toggleCamera = useCallback(async () => {
    const call = callRef.current
    if (!call) return
    if (cameraOn) {
      call.setCamera(false)
      setCameraOn(false)
      return
    }
    if (cameraProblem === 'denied' && !(await requestCamera())) return
    setCameraProblem(null)
    call.setCamera(true)
    setCameraOn(true)
  }, [cameraOn, cameraProblem])

  const switchCamera = useCallback(() => callRef.current?.switchCamera(), [])
  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  return {
    phase,
    consultation,
    setConsultation,
    live,
    micOn,
    cameraOn,
    cameraProblem,
    network,
    remoteVideo,
    localVideo,
    toggleMic,
    toggleCamera,
    switchCamera,
    retry,
  }
}
