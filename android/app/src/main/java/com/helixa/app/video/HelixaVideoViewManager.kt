package com.helixa.app.video

import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewManagerDelegate
import com.facebook.react.viewmanagers.HelixaVideoViewManagerDelegate
import com.facebook.react.viewmanagers.HelixaVideoViewManagerInterface

@ReactModule(name = HelixaVideoViewManager.NAME)
class HelixaVideoViewManager : SimpleViewManager<HelixaVideoView>(), HelixaVideoViewManagerInterface<HelixaVideoView> {
  private val delegate: ViewManagerDelegate<HelixaVideoView> = HelixaVideoViewManagerDelegate(this)

  override fun getDelegate(): ViewManagerDelegate<HelixaVideoView> = delegate

  override fun getName(): String = NAME

  override fun createViewInstance(context: ThemedReactContext): HelixaVideoView = HelixaVideoView(context)

  override fun setSource(view: HelixaVideoView, value: String?) {
    view.setSource(if (value == "local") VideoSource.LOCAL else VideoSource.REMOTE)
  }

  companion object {
    const val NAME = "HelixaVideoView"
  }
}
