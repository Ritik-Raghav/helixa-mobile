package com.helixa.app.video

import android.view.WindowManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.module.annotations.ReactModule
import org.json.JSONException
import org.json.JSONObject

/** JavaScript's handle on [VideoCall]: join, leave, mute and camera, plus the call's events. */
@ReactModule(name = NativeHelixaVideoSpec.NAME)
class HelixaVideoModule(private val context: ReactApplicationContext) : NativeHelixaVideoSpec(context) {

  override fun join(meetingJson: String, attendeeJson: String, remotePrefix: String, promise: Promise) {
    val meeting: JSONObject
    val attendee: JSONObject
    try {
      meeting = JSONObject(meetingJson)
      attendee = JSONObject(attendeeJson)
    } catch (error: JSONException) {
      promise.reject("INVALID_CALL", "The call details couldn't be read.", error)
      return
    }
    UiThreadUtil.runOnUiThread {
      VideoCall.join(context, meeting, attendee, remotePrefix, ::onCallEvent) { error ->
        if (error == null) {
          inCall(true)
          promise.resolve(null)
        } else {
          promise.reject("CALL_FAILED", error.message ?: "The call could not start.", error)
        }
      }
    }
  }

  override fun leave() {
    UiThreadUtil.runOnUiThread {
      VideoCall.leave()
      inCall(false)
    }
  }

  override fun setMuted(muted: Boolean) {
    UiThreadUtil.runOnUiThread { VideoCall.setMuted(muted) }
  }

  override fun startCamera() {
    UiThreadUtil.runOnUiThread {
      VideoCall.startCamera()
      // The camera may have been allowed after the call started; refresh the service so it covers the camera too.
      if (VideoCall.isActive) CallService.start(context)
    }
  }

  override fun stopCamera() {
    UiThreadUtil.runOnUiThread { VideoCall.stopCamera() }
  }

  override fun switchCamera() {
    UiThreadUtil.runOnUiThread { VideoCall.switchCamera() }
  }

  override fun invalidate() {
    UiThreadUtil.runOnUiThread {
      VideoCall.leave()
      inCall(false)
    }
    super.invalidate()
  }

  private fun onCallEvent(event: VideoCallEvent) {
    if (event.type == "stopped") inCall(false)
    val payload = Arguments.createMap().apply {
      putString("type", event.type)
      event.active?.let { putBoolean("active", it) }
      event.reconnecting?.let { putBoolean("reconnecting", it) }
      event.reason?.let { putString("reason", it) }
    }
    emitOnEvent(payload)
  }

  /** While in a call: keep the screen on and keep audio running if the guest leaves the app for a moment. */
  private fun inCall(active: Boolean) {
    val window = context.currentActivity?.window
    if (active) {
      window?.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
      CallService.start(context)
    } else {
      window?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
      CallService.stop(context)
    }
  }
}
