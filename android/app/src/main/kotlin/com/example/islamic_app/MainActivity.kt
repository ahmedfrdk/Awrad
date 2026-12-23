package com.example.islamic_app

import com.ryanheise.audioservice.AudioServiceActivity
import android.app.KeyguardManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : AudioServiceActivity() {
    private val CHANNEL = "com.example.islamic_app/alarm"
    private val SHARE_CHANNEL = "com.islamic_app/share"
    
    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, CHANNEL).setMethodCallHandler { call, result ->
            when (call.method) {
                "wakeUp" -> {
                    applyWakeFlagsForAlarm()
                    result.success(null)
                }
                "dismissKeyguard" -> {
                    try {
                        val keyguardManager = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                            keyguardManager.requestDismissKeyguard(this, null)
                            result.success(true)
                        } else {
                            result.success(false)
                        }
                    } catch (e: Exception) {
                        result.error("KEYGUARD_ERROR", "Failed: ${e.message}", null)
                    }
                }
                "clear" -> {
                    clearWakeFlagsForAlarm()
                    result.success(null)
                }
                else -> result.notImplemented()
            }
        }

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, SHARE_CHANNEL).setMethodCallHandler { call, result ->
            if (call.method == "getApkPath") {
                // Retrieves the path to the installed base.apk
                val apkPath = applicationContext.applicationInfo.sourceDir
                result.success(apkPath)
            } else {
                result.notImplemented()
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (isAlarmNotificationIntent(intent)) {
            applyWakeFlagsForAlarm()
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        // Important: Update the intent so Flutter plugin sees the new one
        setIntent(intent)
        
        if (isAlarmNotificationIntent(intent)) {
            applyWakeFlagsForAlarm()
        }
    }

    private fun isAlarmNotificationIntent(intent: Intent?): Boolean {
        if (intent == null) return false
        val extras = intent.extras ?: return false
        val payload = extras.getString("payload")
        return payload?.startsWith("ADHAN_ALARM") == true
    }

    private fun applyWakeFlagsForAlarm() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
            window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
            )
        }
    }

    private fun clearWakeFlagsForAlarm() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(false)
            setTurnScreenOn(false)
            window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        } else {
            @Suppress("DEPRECATION")
            window.clearFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
            )
        }
    }
}