package io.github.ahmedfrdk.awrad.core.alarm

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.media.AudioAttributes
import android.net.Uri
import io.github.ahmedfrdk.awrad.R

object NotificationChannels {
    /** Silent channel strictly for AdhanPlaybackService foreground notification (service plays adhan_1..5.mp3 directly). */
    const val ADHAN_ALARM = "awrad_adhan_alarm_v1"

    /** Audible fallback channel used only when AdhanPlaybackService cannot be started from background. */
    const val ADHAN_ALARM_FALLBACK = "awrad_adhan_alarm_fallback_v1"

    /** Audible channel for Pre-Adhan reminders and Sunrise alerts. */
    const val PRAYER_REMINDER = "awrad_prayer_reminder_v2"

    /** Silent channel strictly for prayers explicitly configured as SILENT_NOTIFICATION (and phone-call suppression). */
    const val PRAYER_SILENT = "awrad_prayer_silent_v1"

    const val CUSTOM_REMINDERS = "awrad_custom_reminders_v1"
    const val CUSTOM_REMINDERS_SILENT = "awrad_custom_reminders_silent_v1"

    private const val OBSOLETE_ADHAN_PLAYBACK = "awrad_adhan_playback_v1"

    fun ensureAll(context: Context) {
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        // Clean up obsolete dead channel from older builds
        runCatching { manager.deleteNotificationChannel(OBSOLETE_ADHAN_PLAYBACK) }

        val alarmAudio = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()

        val adhanChannel = NotificationChannel(
            ADHAN_ALARM,
            context.getString(R.string.channel_adhan_name),
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = context.getString(R.string.channel_adhan_desc)
            enableVibration(true)
            setSound(null, alarmAudio) // Audio is played directly by AdhanPlaybackService for clean stop control.
            lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            setBypassDnd(true)
        }

        val fallbackSoundUri = Uri.parse("android.resource://${context.packageName}/${R.raw.adhan_default}")
        val adhanFallbackChannel = NotificationChannel(
            ADHAN_ALARM_FALLBACK,
            context.getString(R.string.channel_adhan_fallback_name),
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = context.getString(R.string.channel_adhan_fallback_desc)
            enableVibration(true)
            setSound(fallbackSoundUri, alarmAudio)
            lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            setBypassDnd(true)
        }

        val prayerReminderChannel = NotificationChannel(
            PRAYER_REMINDER,
            context.getString(R.string.channel_prayer_reminder_name),
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = context.getString(R.string.channel_prayer_reminder_desc)
            enableVibration(true)
            lockscreenVisibility = Notification.VISIBILITY_PUBLIC
        }

        val silentChannel = NotificationChannel(
            PRAYER_SILENT,
            context.getString(R.string.channel_prayer_silent_name),
            NotificationManager.IMPORTANCE_DEFAULT
        ).apply {
            description = context.getString(R.string.channel_prayer_silent_desc)
            setSound(null, null)
            enableVibration(false)
            lockscreenVisibility = Notification.VISIBILITY_PUBLIC
        }

        val remindersChannel = NotificationChannel(
            CUSTOM_REMINDERS,
            context.getString(R.string.channel_reminders_name),
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = context.getString(R.string.channel_reminders_desc)
            enableVibration(true)
            lockscreenVisibility = Notification.VISIBILITY_PUBLIC
        }

        val silentRemindersChannel = NotificationChannel(
            CUSTOM_REMINDERS_SILENT,
            context.getString(R.string.channel_reminders_silent_name),
            NotificationManager.IMPORTANCE_DEFAULT
        ).apply {
            description = context.getString(R.string.channel_reminders_silent_desc)
            setSound(null, null)
            enableVibration(false)
            lockscreenVisibility = Notification.VISIBILITY_PUBLIC
        }

        manager.createNotificationChannels(
            listOf(
                adhanChannel,
                adhanFallbackChannel,
                prayerReminderChannel,
                silentChannel,
                remindersChannel,
                silentRemindersChannel
            )
        )
    }
}
