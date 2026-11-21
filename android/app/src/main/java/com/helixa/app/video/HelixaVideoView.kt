package com.helixa.app.video

import android.content.Context
import com.amazonaws.services.chime.sdk.meetings.audiovideo.video.VideoScalingType
import com.amazonaws.services.chime.sdk.meetings.audiovideo.video.gl.TextureRenderView

/**
 * Shows one camera of the current call. A texture view (rather than a surface view) so it clips to rounded
 * corners and layers like any other view, which the small self view over the full-screen video needs.
 */
class HelixaVideoView(context: Context) : TextureRenderView(context) {
  private var source = VideoSource.REMOTE

  init {
    scalingType = VideoScalingType.AspectFill
  }

  internal fun setSource(value: VideoSource) {
    if (value == source) return
    if (isAttachedToWindow) VideoCall.detach(source, this)
    source = value
    if (isAttachedToWindow) VideoCall.attach(source, this)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    VideoCall.attach(source, this)
  }

  override fun onDetachedFromWindow() {
    VideoCall.detach(source, this)
    super.onDetachedFromWindow()
  }
}
