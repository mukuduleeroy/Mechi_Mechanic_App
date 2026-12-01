package com.mechi.mechi

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.media.AudioAttributes
import android.media.Ringtone
import android.media.RingtoneManager
import android.os.Build
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private var calloutRing: Ringtone? = null

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                "mechi_callouts", "Assistance call-outs", NotificationManager.IMPORTANCE_HIGH
            )
            channel.setSound(
                Uri.parse("android.resource://$packageName/raw/callout_ring"),
                AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).build()
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "mechi/job_actions")
            .setMethodCallHandler { call, result ->
                val argument = call.arguments as? String
                if (argument == null) {
                    result.success(false)
                    return@setMethodCallHandler
                }
                when (call.method) {
                    "ringCallout" -> {
                        val sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
                        calloutRing?.stop()
                        calloutRing = RingtoneManager.getRingtone(this, sound)
                        calloutRing?.play()
                        result.success(calloutRing != null)
                    }
                    "directions" -> {
                        val uri = Uri.parse(argument)
                        if (uri.scheme != "https" || uri.host != "www.google.com") {
                            result.success(false)
                        } else {
                            val maps = Intent(Intent.ACTION_VIEW, uri)
                                .setPackage("com.google.android.apps.maps")
                            result.success(open(maps) || open(Intent(Intent.ACTION_VIEW, uri)))
                        }
                    }
                    "dial" -> result.success(open(Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", argument, null))))
                    else -> result.notImplemented()
                }
            }
    }

    private fun open(intent: Intent): Boolean {
        return try {
            startActivity(intent)
            true
        } catch (_: ActivityNotFoundException) {
            false
        } catch (_: SecurityException) {
            false
        }
    }
}
