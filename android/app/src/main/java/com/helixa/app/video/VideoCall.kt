package com.helixa.app.video

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.os.Handler
import android.os.Looper
import android.util.Log
import androidx.core.content.ContextCompat
import com.amazonaws.services.chime.sdk.meetings.audiovideo.AttendeeInfo
import com.amazonaws.services.chime.sdk.meetings.audiovideo.AudioVideoFacade
import com.amazonaws.services.chime.sdk.meetings.audiovideo.AudioVideoObserver
import com.amazonaws.services.chime.sdk.meetings.audiovideo.SignalUpdate
import com.amazonaws.services.chime.sdk.meetings.audiovideo.VolumeUpdate
import com.amazonaws.services.chime.sdk.meetings.audiovideo.video.RemoteVideoSource
import com.amazonaws.services.chime.sdk.meetings.audiovideo.video.VideoPauseState
import com.amazonaws.services.chime.sdk.meetings.audiovideo.video.VideoTileObserver
import com.amazonaws.services.chime.sdk.meetings.audiovideo.video.VideoTileState
import com.amazonaws.services.chime.sdk.meetings.device.DeviceChangeObserver
import com.amazonaws.services.chime.sdk.meetings.device.MediaDevice
import com.amazonaws.services.chime.sdk.meetings.device.MediaDeviceType
import com.amazonaws.services.chime.sdk.meetings.realtime.RealtimeObserver
import com.amazonaws.services.chime.sdk.meetings.session.Attendee
import com.amazonaws.services.chime.sdk.meetings.session.CreateAttendeeResponse
import com.amazonaws.services.chime.sdk.meetings.session.CreateMeetingResponse
import com.amazonaws.services.chime.sdk.meetings.session.DefaultMeetingSession
import com.amazonaws.services.chime.sdk.meetings.session.MediaPlacement
import com.amazonaws.services.chime.sdk.meetings.session.Meeting
import com.amazonaws.services.chime.sdk.meetings.session.MeetingFeatures
import com.amazonaws.services.chime.sdk.meetings.session.MeetingSession
import com.amazonaws.services.chime.sdk.meetings.session.MeetingSessionConfiguration
import com.amazonaws.services.chime.sdk.meetings.session.MeetingSessionStatus
import com.amazonaws.services.chime.sdk.meetings.session.MeetingSessionStatusCode
import com.amazonaws.services.chime.sdk.meetings.utils.logger.ConsoleLogger
import com.amazonaws.services.chime.sdk.meetings.utils.logger.LogLevel
import org.json.JSONObject

/** Which camera a video view shows. */
internal enum class VideoSource { LOCAL, REMOTE }

/** One thing the call reports to JavaScript (see `src/native/NativeHelixaVideo.ts`). */
internal data class VideoCallEvent(
  val type: String,
  val active: Boolean? = null,
  val reconnecting: Boolean? = null,
  val reason: String? = null,
)

/**
 * The one Amazon Chime SDK meeting the app can be in. Everything here runs on the main thread: the SDK
 * calls its observers there, and the module and the video views post to it.
 *
 * The other side is recognised by the prefix of its external user id ("practitioner-"), never by name, so
 * no personal data reaches the media service. Video views ask for a source (local or remote); the call binds
 * whichever tile currently carries that source, so JavaScript never handles tile ids.
 */
internal object VideoCall {
  private const val TAG = "HelixaVideo"
  private val main = Handler(Looper.getMainLooper())

  private var session: MeetingSession? = null
  private var appContext: Context? = null
  private var ownAttendeeId: String? = null
  private var remotePrefix = ""
  private var onEvent: ((VideoCallEvent) -> Unit)? = null
  private var onStarted: ((Throwable?) -> Unit)? = null
  private var started = false
  private var leaving = false

  private val externalIds = mutableMapOf<String, String>()
  private val remoteAttendees = mutableSetOf<String>()
  private val tiles = mutableMapOf<VideoSource, Int>()
  private val views = mutableMapOf<VideoSource, HelixaVideoView>()

  private val audioVideo: AudioVideoFacade?
    get() = session?.audioVideo

  val isActive: Boolean
    get() = session != null

  fun join(
    context: Context,
    meeting: JSONObject,
    attendee: JSONObject,
    prefix: String,
    events: (VideoCallEvent) -> Unit,
    whenStarted: (Throwable?) -> Unit,
  ) {
    if (session != null) leave()

    val configuration = try {
      configurationOf(meeting, attendee)
    } catch (error: Exception) {
      whenStarted(IllegalArgumentException("The call details are incomplete.", error))
      return
    }

    val meetingSession = DefaultMeetingSession(configuration, ConsoleLogger(LogLevel.WARN), context.applicationContext)
    session = meetingSession
    appContext = context.applicationContext
    ownAttendeeId = configuration.credentials.attendeeId
    remotePrefix = prefix
    onEvent = events
    onStarted = whenStarted
    started = false
    leaving = false

    val av = meetingSession.audioVideo
    av.addAudioVideoObserver(observer)
    av.addRealtimeObserver(observer)
    av.addVideoTileObserver(observer)
    av.addDeviceChangeObserver(observer)
    av.start()
    av.startRemoteVideo()
  }

  fun leave() {
    val av = audioVideo ?: return
    leaving = true
    runCatching { av.stopLocalVideo() }
    runCatching { av.stopRemoteVideo() }
    tiles.values.forEach { tileId -> runCatching { av.unbindVideoView(tileId) } }
    av.removeAudioVideoObserver(observer)
    av.removeRealtimeObserver(observer)
    av.removeVideoTileObserver(observer)
    av.removeDeviceChangeObserver(observer)
    runCatching { av.stop() }
    reset()
  }

  fun setMuted(muted: Boolean) {
    val av = audioVideo ?: return
    if (muted) av.realtimeLocalMute() else av.realtimeLocalUnmute()
  }

  fun startCamera() {
    val av = audioVideo ?: return
    val context = appContext ?: return
    if (ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
      emit(VideoCallEvent("cameraUnavailable"))
      return
    }
    try {
      av.startLocalVideo()
    } catch (error: Exception) {
      Log.w(TAG, "Camera could not start", error)
      emit(VideoCallEvent("cameraUnavailable"))
    }
  }

  fun stopCamera() {
    runCatching { audioVideo?.stopLocalVideo() }
  }

  fun switchCamera() {
    val av = audioVideo ?: return
    runCatching { av.switchCamera() }
    views[VideoSource.LOCAL]?.mirror = isFrontCamera()
  }

  /** A video view asking to show [source]; the latest view for a source wins. */
  fun attach(source: VideoSource, view: HelixaVideoView) {
    views[source] = view
    view.mirror = source == VideoSource.LOCAL && isFrontCamera()
    bind(source)
  }

  fun detach(source: VideoSource, view: HelixaVideoView) {
    if (views[source] === view) views.remove(source)
  }

  private fun bind(source: VideoSource) {
    val av = audioVideo ?: return
    val tileId = tiles[source] ?: return
    val view = views[source] ?: return
    // Binding a tile to a new view lets the SDK release the old one; the tile itself stays.
    av.bindVideoView(view, tileId)
  }

  private fun isFrontCamera(): Boolean =
    audioVideo?.getActiveCamera()?.type?.let { it == MediaDeviceType.VIDEO_FRONT_CAMERA } ?: true

  /** Video calls use the loudspeaker, or a headset or Bluetooth device when one is connected, never the earpiece. */
  private fun chooseAudioRoute(devices: List<MediaDevice>? = null) {
    val av = audioVideo ?: return
    try {
      val available = devices ?: av.listAudioDevices()
      val best = available.filter { it.type != MediaDeviceType.AUDIO_HANDSET }.minByOrNull { it.order }
        ?: available.minByOrNull { it.order }
        ?: return
      if (av.getActiveAudioDevice() != best) av.chooseAudioDevice(best)
    } catch (error: SecurityException) {
      Log.w(TAG, "Audio route unchanged: Bluetooth permission not granted", error)
    }
  }

  private fun isRemote(attendeeId: String): Boolean {
    if (attendeeId == ownAttendeeId) return false
    val externalUserId = externalIds[attendeeId] ?: return true
    return externalUserId.startsWith(remotePrefix)
  }

  private fun sourceOf(state: VideoTileState): VideoSource? = when {
    state.isContent -> null
    state.isLocalTile -> VideoSource.LOCAL
    isRemote(state.attendeeId) -> VideoSource.REMOTE
    else -> null
  }

  private fun videoEvent(source: VideoSource, active: Boolean) =
    VideoCallEvent(if (source == VideoSource.LOCAL) "localVideo" else "remoteVideo", active = active)

  private fun emit(event: VideoCallEvent) {
    onEvent?.invoke(event)
  }

  private fun finishStart(error: Throwable?) {
    val callback = onStarted ?: return
    onStarted = null
    callback(error)
  }

  private fun stoppedReason(code: MeetingSessionStatusCode?): String = when (code) {
    MeetingSessionStatusCode.AudioCallEnded, MeetingSessionStatusCode.AudioServerHungup -> "ended"
    MeetingSessionStatusCode.AudioJoinedFromAnotherDevice -> "elsewhere"
    else -> "failed"
  }

  private fun reset() {
    finishStart(IllegalStateException("The call was closed."))
    session = null
    appContext = null
    ownAttendeeId = null
    onEvent = null
    started = false
    leaving = false
    externalIds.clear()
    remoteAttendees.clear()
    tiles.clear()
  }

  private fun configurationOf(meeting: JSONObject, attendee: JSONObject): MeetingSessionConfiguration {
    val placement = meeting.getJSONObject("MediaPlacement")
    val features = meeting.optJSONObject("MeetingFeatures")
    return MeetingSessionConfiguration(
      CreateMeetingResponse(
        Meeting(
          meeting.optStringOrNull("ExternalMeetingId"),
          MediaPlacement(
            placement.optString("AudioFallbackUrl", ""),
            placement.getString("AudioHostUrl"),
            placement.getString("SignalingUrl"),
            placement.optString("TurnControlUrl", ""),
            placement.optStringOrNull("EventIngestionUrl"),
          ),
          meeting.getString("MediaRegion"),
          meeting.getString("MeetingId"),
          MeetingFeatures(
            features?.optJSONObject("Video")?.optStringOrNull("MaxResolution"),
            features?.optJSONObject("Content")?.optStringOrNull("MaxResolution"),
          ),
        ),
      ),
      CreateAttendeeResponse(
        Attendee(attendee.getString("AttendeeId"), attendee.getString("ExternalUserId"), attendee.getString("JoinToken")),
      ),
    )
  }

  private fun JSONObject.optStringOrNull(name: String): String? =
    if (has(name) && !isNull(name)) getString(name) else null

  private val observer = object : AudioVideoObserver, RealtimeObserver, VideoTileObserver, DeviceChangeObserver {
    override fun onAudioSessionStartedConnecting(reconnecting: Boolean) {
      if (reconnecting) emit(VideoCallEvent("reconnecting"))
    }

    override fun onAudioSessionStarted(reconnecting: Boolean) {
      if (!started) {
        started = true
        chooseAudioRoute()
        finishStart(null)
        emit(VideoCallEvent("started", reconnecting = false))
      } else {
        emit(VideoCallEvent("started", reconnecting = true))
      }
    }

    override fun onAudioSessionDropped() {
      emit(VideoCallEvent("reconnecting"))
    }

    override fun onAudioSessionStopped(sessionStatus: MeetingSessionStatus) {
      if (leaving) return
      val code = sessionStatus.statusCode
      Log.w(TAG, "Call stopped: $code")
      if (!started) finishStart(IllegalStateException("The call could not start ($code)."))
      val events = onEvent
      val stoppedSession = session
      // Tear down after the SDK has finished notifying its observers, not from inside its callback.
      main.post {
        if (session === stoppedSession) leave()
        events?.invoke(VideoCallEvent("stopped", reason = stoppedReason(code)))
      }
    }

    override fun onAudioSessionCancelledReconnect() = Unit

    override fun onConnectionRecovered() {
      emit(VideoCallEvent("connectionRecovered"))
    }

    override fun onConnectionBecamePoor() {
      emit(VideoCallEvent("poorConnection"))
    }

    override fun onVideoSessionStartedConnecting() = Unit

    override fun onVideoSessionStarted(sessionStatus: MeetingSessionStatus) {
      if (sessionStatus.statusCode == MeetingSessionStatusCode.VideoAtCapacityViewOnly) {
        emit(VideoCallEvent("cameraUnavailable"))
      }
    }

    override fun onVideoSessionStopped(sessionStatus: MeetingSessionStatus) = Unit

    override fun onRemoteVideoSourceUnavailable(sources: List<RemoteVideoSource>) = Unit

    override fun onRemoteVideoSourceAvailable(sources: List<RemoteVideoSource>) = Unit

    override fun onCameraSendAvailabilityUpdated(available: Boolean) {
      if (!available) emit(VideoCallEvent("cameraUnavailable"))
    }

    override fun onVolumeChanged(volumeUpdates: Array<VolumeUpdate>) = Unit

    override fun onSignalStrengthChanged(signalUpdates: Array<SignalUpdate>) = Unit

    override fun onAttendeesJoined(attendeeInfo: Array<AttendeeInfo>) {
      val wasPresent = remoteAttendees.isNotEmpty()
      attendeeInfo.forEach { info ->
        externalIds[info.attendeeId] = info.externalUserId
        if (info.attendeeId != ownAttendeeId && info.externalUserId.startsWith(remotePrefix)) {
          remoteAttendees.add(info.attendeeId)
        }
      }
      if (!wasPresent && remoteAttendees.isNotEmpty()) emit(VideoCallEvent("remotePresence", active = true))
    }

    override fun onAttendeesLeft(attendeeInfo: Array<AttendeeInfo>) = removeAttendees(attendeeInfo)

    override fun onAttendeesDropped(attendeeInfo: Array<AttendeeInfo>) = removeAttendees(attendeeInfo)

    override fun onAttendeesMuted(attendeeInfo: Array<AttendeeInfo>) = Unit

    override fun onAttendeesUnmuted(attendeeInfo: Array<AttendeeInfo>) = Unit

    private fun removeAttendees(attendeeInfo: Array<AttendeeInfo>) {
      val wasPresent = remoteAttendees.isNotEmpty()
      attendeeInfo.forEach { remoteAttendees.remove(it.attendeeId) }
      if (wasPresent && remoteAttendees.isEmpty()) emit(VideoCallEvent("remotePresence", active = false))
    }

    override fun onVideoTileAdded(tileState: VideoTileState) {
      val source = sourceOf(tileState) ?: return
      tiles[source] = tileState.tileId
      bind(source)
      emit(videoEvent(source, tileState.pauseState == VideoPauseState.Unpaused))
    }

    override fun onVideoTileRemoved(tileState: VideoTileState) {
      val source = sourceOf(tileState) ?: return
      if (tiles[source] != tileState.tileId) return
      tiles.remove(source)
      runCatching { audioVideo?.unbindVideoView(tileState.tileId) }
      emit(videoEvent(source, false))
    }

    override fun onVideoTilePaused(tileState: VideoTileState) {
      val source = sourceOf(tileState) ?: return
      if (tiles[source] == tileState.tileId) emit(videoEvent(source, false))
    }

    override fun onVideoTileResumed(tileState: VideoTileState) {
      val source = sourceOf(tileState) ?: return
      if (tiles[source] == tileState.tileId) emit(videoEvent(source, true))
    }

    override fun onVideoTileSizeChanged(tileState: VideoTileState) = Unit

    override fun onAudioDeviceChanged(freshAudioDeviceList: List<MediaDevice>) {
      if (started) chooseAudioRoute(freshAudioDeviceList)
    }
  }
}
