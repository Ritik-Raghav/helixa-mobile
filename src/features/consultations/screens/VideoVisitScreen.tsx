import React, { useEffect, useRef, useState, type ReactNode } from 'react'
import { Alert as NativeAlert, Animated, Easing, Linking, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowLeft, Mic, MicOff, Phone, PhoneOff, RotateCcw, SwitchCamera, Video, VideoOff, WifiOff } from 'lucide-react-native'
import { Emblem } from '../../../components/brand/Emblem'
import { Button } from '../../../components/ui/Button'
import { ApiError } from '../../../lib/api/client'
import type { RootScreenProps } from '../../../navigation/types'
import { colors, fonts, radius, space, text } from '../../../theme/tokens'
import { PractitionerAvatar } from '../../programmes/components/PractitionerAvatar'
import { requestPhoneFallback } from '../api/consultationsApi'
import { useNow } from '../hooks/useNow'
import { useVideoVisit, type VisitPhase } from '../hooks/useVideoVisit'
import { countdown, formatTime, PROGRAMMES } from '../model/status'
import type { ConsultationDetail } from '../model/types'
import { VideoView } from '../video/VideoView'

const STAGE = colors.tealPressed
const ON_DARK = colors.textOnTeal
const ON_DARK_SOFT = 'rgba(250, 247, 242, 0.72)'

/** Gold chip with a softly pulsing dot, as on the website's waiting room. */
function PulseChip({ label }: { label: string }) {
  const pulse = useRef(new Animated.Value(1)).current
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.35, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    )
    loop.start()
    return () => loop.stop()
  }, [pulse])
  return (
    <View style={styles.chip}>
      <Animated.View style={[styles.chipDot, { opacity: pulse }]} />
      <Text style={styles.chipText}>{label}</Text>
    </View>
  )
}

function Portrait({ consultation }: { consultation: ConsultationDetail | null }) {
  return consultation?.practitioner?.photoUrl ? (
    <View style={styles.portrait}>
      <PractitionerAvatar photoUrl={consultation.practitioner.photoUrl} size={96} />
    </View>
  ) : (
    <Emblem size={72} />
  )
}

function Message({ icon, title, text: body, children }: { icon?: ReactNode; title: string; text?: string; children?: ReactNode }) {
  return (
    <View style={styles.message}>
      {icon}
      <Text style={styles.messageTitle} accessibilityRole="header">
        {title}
      </Text>
      {body ? <Text style={styles.messageText}>{body}</Text> : null}
      {children}
    </View>
  )
}

interface ControlProps {
  label: string
  onPress: () => void
  off?: boolean
  leave?: boolean
  children: ReactNode
}

function Control({ label, onPress, off = false, leave = false, children }: ControlProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.control, off && styles.controlOff, leave && styles.controlLeave, pressed && styles.controlPressed]}
    >
      {children}
    </Pressable>
  )
}

/** "Video not working? Ask to be called instead" (Q-17), on every state of the visit except the end. */
function PhoneFallback({ consultation, onChange }: { consultation: ConsultationDetail; onChange: (next: ConsultationDetail) => void }) {
  const [busy, setBusy] = useState(false)
  const [phone, setPhone] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (consultation.phoneFallbackRequestedAt || phone) {
    return (
      <View style={styles.fallback} accessibilityRole="text">
        <Phone size={14} color={colors.goldLight} strokeWidth={1.8} />
        <Text style={styles.fallbackText}>
          {phone ? `Your practitioner will call you on ${phone}.` : 'Your practitioner will call your registered number.'}
        </Text>
      </View>
    )
  }

  const ask = async () => {
    setBusy(true)
    setError(null)
    try {
      const response = await requestPhoneFallback(consultation.id)
      setPhone(response.phone)
      onChange(response.consultation)
    } catch (failure) {
      setError(
        failure instanceof ApiError && failure.status === 409
          ? failure.message
          : "We couldn't send your request. Please message the Concierge Desk.",
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <View style={styles.fallbackWrap}>
      <Pressable accessibilityRole="button" onPress={ask} disabled={busy} hitSlop={8} style={styles.fallback}>
        <Phone size={14} color={colors.goldLight} strokeWidth={1.8} />
        <Text style={[styles.fallbackText, styles.fallbackLink]}>
          {busy ? 'Sending your request…' : 'Video not working? Ask to be called instead'}
        </Text>
      </Pressable>
      {error ? <Text style={styles.fallbackError}>{error}</Text> : null}
    </View>
  )
}

function waitingCopy(phase: VisitPhase, consultation: ConsultationDetail | null, now: number) {
  const name = consultation?.practitioner?.name ?? 'Your practitioner'
  const status = consultation?.status
  const startsIn = consultation ? countdown(consultation.startsAt, now) : null
  if (phase.kind === 'joining') return { chip: 'Waiting room', title: 'Connecting…', text: 'Setting up your microphone and camera.' }
  if (status === 'IN_PROGRESS') return { chip: 'In progress', title: `${name} has started your consultation`, text: 'They will join you here in a moment.' }
  if (status === 'PRACTITIONER_DELAYED') return { chip: 'Practitioner delayed', title: `${name} is running a little late`, text: 'Please stay on this screen.' }
  return { chip: 'Waiting room', title: `${name} will admit you shortly`, text: startsIn ? `Your consultation starts ${startsIn}.` : 'Please stay on this screen.' }
}

/** G28 video visit: waiting room, call view and controls, on Amazon Chime SDK. */
export function VideoVisitScreen({ navigation, route }: RootScreenProps<'VideoVisit'>) {
  const { id } = route.params
  const insets = useSafeAreaInsets()
  const now = useNow(1000)
  const visit = useVideoVisit(id)
  const { phase, consultation } = visit
  const inCall = phase.kind === 'waiting' || phase.kind === 'live'
  const inCallRef = useRef(inCall)
  inCallRef.current = inCall

  // Leaving by the back gesture or button asks first while the call is on.
  useEffect(
    () =>
      navigation.addListener('beforeRemove', (event) => {
        if (!inCallRef.current) return
        event.preventDefault()
        NativeAlert.alert('Leave the consultation?', 'You can join again while it is still open.', [
          { text: 'Stay', style: 'cancel' },
          { text: 'Leave', style: 'destructive', onPress: () => navigation.dispatch(event.data.action) },
        ])
      }),
    [navigation],
  )

  const back = () =>
    navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Consultation', { id })

  const programme = consultation ? PROGRAMMES[consultation.programme] : null
  const name = consultation?.practitioner?.name ?? 'Your practitioner'
  const showRemote = phase.kind === 'live' && visit.remoteVideo
  const showSelf = inCall || phase.kind === 'joining'
  const waiting = waitingCopy(phase, consultation, now)

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      {/* Kept mounted for the whole visit, so the practitioner's video appears the moment it arrives. */}
      <VideoView source="remote" style={[StyleSheet.absoluteFill, !showRemote && styles.hidden]} />

      <View style={[styles.header, showRemote && styles.headerOverVideo, { paddingTop: insets.top + space[3] }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Leave the visit" onPress={back} hitSlop={10} style={styles.back}>
          <ArrowLeft size={20} color={ON_DARK} />
        </Pressable>
        <View style={styles.headerText}>
          {programme ? <Text style={styles.eyebrow}>{programme.title}</Text> : null}
          <Text style={styles.title}>Video visit</Text>
          {consultation ? (
            <Text style={styles.when}>{`${formatTime(consultation.startsAt)} · ${consultation.durationMinutes} minutes`}</Text>
          ) : null}
        </View>
        {visit.network !== 'ok' && inCall ? (
          <View style={styles.network} accessibilityRole="alert">
            <WifiOff size={13} color={ON_DARK} />
            <Text style={styles.networkText}>{visit.network === 'reconnecting' ? 'Reconnecting…' : 'Weak connection'}</Text>
          </View>
        ) : null}
      </View>

      {!visit.live && inCall ? (
        <View style={styles.testMode}>
          <Text style={styles.testModeText}>
            Test mode: the video service isn't connected, so you and your practitioner can't see or hear each other.
          </Text>
        </View>
      ) : null}

      <View style={styles.stage}>
        {phase.kind === 'live' && !visit.remoteVideo ? (
          <Message title={`${name} is here`} text="Their camera is off. You can still hear each other.">
            <Portrait consultation={consultation} />
          </Message>
        ) : null}

        {phase.kind === 'waiting' || phase.kind === 'joining' ? (
          <View style={styles.message}>
            <Portrait consultation={consultation} />
            <PulseChip label={waiting.chip} />
            <Text style={styles.messageTitle} accessibilityRole="header">
              {waiting.title}
            </Text>
            <Text style={styles.messageText}>{waiting.text}</Text>
          </View>
        ) : null}

        {phase.kind === 'microphone' ? (
          <Message
            icon={<MicOff size={28} color={colors.goldLight} strokeWidth={1.5} />}
            title="Allow the microphone"
            text="Your practitioner needs to hear you. Allow HELIXA to use the microphone in your phone's settings, then try again."
          >
            <View style={styles.actions}>
              <Button onPress={() => Linking.openSettings().catch(() => undefined)}>Open settings</Button>
              <Button variant="secondary" onPress={visit.retry} iconEnd={<RotateCcw size={15} color={colors.teal} />}>
                Try again
              </Button>
            </View>
          </Message>
        ) : null}

        {phase.kind === 'connection' ? (
          <Message
            icon={<WifiOff size={28} color={colors.goldLight} strokeWidth={1.5} />}
            title="We lost the connection"
            text="Check your internet connection, then reconnect."
          >
            <Button variant="secondary" onPress={visit.retry} iconEnd={<RotateCcw size={15} color={colors.teal} />}>
              Reconnect
            </Button>
          </Message>
        ) : null}

        {phase.kind === 'blocked' ? (
          <Message title="You can't join just now" text={phase.message}>
            <Button variant="secondary" onPress={back}>
              Back to consultation
            </Button>
          </Message>
        ) : null}

        {phase.kind === 'ended' ? (
          <Message title="Your consultation has ended" text="Your notes are shared in the app once your practitioner has approved them.">
            <Emblem size={64} />
            <Button variant="secondary" onPress={back}>
              Back to consultation
            </Button>
          </Message>
        ) : null}
      </View>

      {showSelf ? (
        <View style={[styles.self, { top: insets.top + 96 }]}>
          <VideoView source="local" style={[StyleSheet.absoluteFill, !(visit.cameraOn && visit.localVideo) && styles.hidden]} />
          {!(visit.cameraOn && visit.localVideo) ? (
            <View style={styles.selfOff}>
              <VideoOff size={20} color={ON_DARK_SOFT} strokeWidth={1.6} />
            </View>
          ) : null}
          <Text style={styles.selfLabel}>{visit.micOn ? 'You' : 'You · muted'}</Text>
        </View>
      ) : null}

      {inCall ? (
        <View style={[styles.bottom, { paddingBottom: insets.bottom + space[4] }]}>
          {visit.cameraProblem ? (
            <Text style={styles.notice}>
              {visit.cameraProblem === 'denied'
                ? 'The camera is not allowed. Tap the camera button to allow it, or carry on by voice.'
                : "Your camera isn't available right now. You can still talk."}
            </Text>
          ) : null}
          <View style={styles.controls} accessibilityRole="toolbar">
            <Control label={visit.micOn ? 'Mute microphone' : 'Unmute microphone'} onPress={visit.toggleMic} off={!visit.micOn}>
              {visit.micOn ? <Mic size={22} color={ON_DARK} strokeWidth={1.7} /> : <MicOff size={22} color={colors.teal} strokeWidth={1.7} />}
            </Control>
            <Control label={visit.cameraOn ? 'Turn camera off' : 'Turn camera on'} onPress={() => visit.toggleCamera().catch(() => undefined)} off={!visit.cameraOn}>
              {visit.cameraOn ? <Video size={22} color={ON_DARK} strokeWidth={1.7} /> : <VideoOff size={22} color={colors.teal} strokeWidth={1.7} />}
            </Control>
            {visit.cameraOn ? (
              <Control label="Switch camera" onPress={visit.switchCamera}>
                <SwitchCamera size={22} color={ON_DARK} strokeWidth={1.7} />
              </Control>
            ) : null}
            <Control label="Leave the visit" onPress={back} leave>
              <PhoneOff size={22} color={colors.urgent} strokeWidth={1.8} />
            </Control>
          </View>
          {consultation ? <PhoneFallback consultation={consultation} onChange={visit.setConsultation} /> : null}
        </View>
      ) : phase.kind === 'microphone' || phase.kind === 'connection' ? (
        <View style={[styles.bottom, { paddingBottom: insets.bottom + space[4] }]}>
          {consultation ? <PhoneFallback consultation={consultation} onChange={visit.setConsultation} /> : null}
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: STAGE,
  },
  hidden: {
    opacity: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
    paddingHorizontal: space[4],
    paddingBottom: space[3],
  },
  headerOverVideo: {
    backgroundColor: 'rgba(19, 48, 47, 0.55)',
  },
  back: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(250, 247, 242, 0.12)',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    fontFamily: fonts.sansBold,
    fontSize: text.xxs,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.goldLight,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    color: ON_DARK,
  },
  when: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: ON_DARK_SOFT,
  },
  network: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[1],
    paddingVertical: 5,
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
    backgroundColor: 'rgba(165, 70, 60, 0.85)',
  },
  networkText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: ON_DARK,
  },
  testMode: {
    marginHorizontal: space[4],
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: 'rgba(250, 247, 242, 0.1)',
  },
  testModeText: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: ON_DARK_SOFT,
  },
  stage: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: space[6],
  },
  message: {
    alignItems: 'center',
    gap: space[3],
  },
  messageTitle: {
    textAlign: 'center',
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 32,
    color: ON_DARK,
  },
  messageText: {
    textAlign: 'center',
    fontFamily: fonts.sansLight,
    fontSize: text.sm,
    lineHeight: 21,
    color: ON_DARK_SOFT,
  },
  actions: {
    alignSelf: 'stretch',
    gap: space[3],
    marginTop: space[2],
  },
  portrait: {
    padding: 4,
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: 54,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingVertical: 5,
    paddingHorizontal: space[3],
    borderRadius: radius.pill,
    backgroundColor: 'rgba(212, 188, 146, 0.18)',
  },
  chipDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.goldLight,
  },
  chipText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.goldLight,
  },
  self: {
    position: 'absolute',
    right: space[4],
    width: 108,
    height: 152,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: radius.lg,
    backgroundColor: colors.teal,
  },
  selfOff: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selfLabel: {
    position: 'absolute',
    left: space[2],
    bottom: space[2],
    paddingVertical: 2,
    paddingHorizontal: space[2],
    overflow: 'hidden',
    borderRadius: radius.pill,
    backgroundColor: 'rgba(19, 48, 47, 0.7)',
    fontFamily: fonts.sansMedium,
    fontSize: text.xxs,
    color: ON_DARK,
  },
  bottom: {
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[4],
  },
  notice: {
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: ON_DARK_SOFT,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[2],
    borderRadius: radius.pill,
    backgroundColor: 'rgba(19, 48, 47, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(250, 247, 242, 0.14)',
  },
  control: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: 'rgba(250, 247, 242, 0.14)',
  },
  controlOff: {
    backgroundColor: colors.ivory,
  },
  controlLeave: {
    backgroundColor: colors.ivory,
  },
  controlPressed: {
    opacity: 0.7,
  },
  fallbackWrap: {
    alignItems: 'center',
    gap: space[1],
  },
  fallback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: 32,
  },
  fallbackText: {
    flexShrink: 1,
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: ON_DARK_SOFT,
  },
  fallbackLink: {
    textDecorationLine: 'underline',
    color: colors.goldLight,
  },
  fallbackError: {
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: text.xs,
    color: colors.urgentBg,
  },
})
