package com.helixa.app.video

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import com.helixa.app.R

/**
 * Keeps the microphone (and camera) working while a consultation is on and the guest briefly switches
 * apps. Android only allows that from a foreground service with a visible notification. The notification
 * says a consultation is in progress and nothing more: no names, no health details.
 */
class CallService : Service() {
  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    createChannel()
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        ServiceCompat.startForeground(this, NOTIFICATION_ID, notification(), serviceTypes(this))
      } else {
        startForeground(NOTIFICATION_ID, notification())
      }
    } catch (error: RuntimeException) {
      Log.w(TAG, "Could not keep the call running in the background", error)
      stopSelf()
    }
    return START_NOT_STICKY
  }

  private fun notification(): Notification {
    val open = packageManager.getLaunchIntentForPackage(packageName)?.apply {
      flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_REORDER_TO_FRONT
    }
    val tap = open?.let {
      PendingIntent.getActivity(this, 0, it, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    }
    return NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(R.mipmap.ic_launcher)
      .setContentTitle("HELIXA consultation in progress")
      .setContentText("Tap to return to your consultation.")
      .setCategory(NotificationCompat.CATEGORY_CALL)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setOngoing(true)
      .setSilent(true)
      .setContentIntent(tap)
      .build()
  }

  private fun createChannel() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager = getSystemService(NotificationManager::class.java)
    if (manager.getNotificationChannel(CHANNEL_ID) != null) return
    val channel = NotificationChannel(CHANNEL_ID, "Video consultations", NotificationManager.IMPORTANCE_LOW).apply {
      description = "Shown while a video consultation is in progress."
      setShowBadge(false)
    }
    manager.createNotificationChannel(channel)
  }

  companion object {
    private const val TAG = "HelixaVideo"
    private const val CHANNEL_ID = "consultation-call"
    private const val NOTIFICATION_ID = 4107

    private fun granted(context: Context, permission: String) =
      ContextCompat.checkSelfPermission(context, permission) == PackageManager.PERMISSION_GRANTED

    /** Only what has been granted: Android refuses a microphone or camera service without the permission. */
    private fun serviceTypes(context: Context): Int {
      var types = 0
      if (granted(context, Manifest.permission.RECORD_AUDIO)) types = types or ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
      if (granted(context, Manifest.permission.CAMERA)) types = types or ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA
      return types
    }

    /** Starts (or refreshes) the service; never without the microphone, as the service must then show at once. */
    fun start(context: Context) {
      if (!granted(context, Manifest.permission.RECORD_AUDIO)) return
      try {
        ContextCompat.startForegroundService(context, Intent(context, CallService::class.java))
      } catch (error: RuntimeException) {
        Log.w(TAG, "Could not start the call service", error)
      }
    }

    fun stop(context: Context) {
      context.stopService(Intent(context, CallService::class.java))
    }
  }
}
