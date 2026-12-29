package io.github.ahmedfrdk.awrad.core.alarm

import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.PowerManager
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import dagger.hilt.android.AndroidEntryPoint
import io.github.ahmedfrdk.awrad.MainActivity
import io.github.ahmedfrdk.awrad.R
import io.github.ahmedfrdk.awrad.core.data.db.CustomReminderDao
import io.github.ahmedfrdk.awrad.core.data.prefs.UserPreferencesDataStore
import io.github.ahmedfrdk.awrad.domain.prayer.AlarmKind
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import javax.inject.Inject

@AndroidEntryPoint
class AdhanAlarmReceiver : BroadcastReceiver() {

    @Inject lateinit var scheduler: AdhanAlarmScheduler
    @Inject lateinit var prefsDataStore: UserPreferencesDataStore
    @Inject lateinit var reminderDao: CustomReminderDao
    @Inject lateinit var directBootStore: DirectBootStore

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == ACTION_SNOOZE_REMINDER) {
            val notificationId = intent.getIntExtra(EXTRA_NOTIFICATION_ID, 20_000)
            val reminderId = intent.getIntExtra(AdhanAlarmScheduler.EXTRA_REMINDER_ID, 0)
            val title = intent.getStringExtra(AdhanAlarmScheduler.EXTRA_TITLE).orEmpty().ifBlank { "تنبيه أوراد" }
            val body = intent.getStringExtra(AdhanAlarmScheduler.EXTRA_BODY).orEmpty()
            val payload = intent.getStringExtra(AdhanAlarmScheduler.EXTRA_PAYLOAD).orEmpty()
            val silent = intent.getBooleanExtra(AdhanAlarmScheduler.EXTRA_SILENT, false)
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            nm.cancel(notificationId)
            scheduler.scheduleSnoozeReminder(
                notificationId = notificationId,
                reminderId = reminderId,
                title = title,
                body = body,
                payload = payload,
                silent = silent,
                delayMinutes = SNOOZE_MINUTES
            )
            return
        }

        if (intent.action != ACTION_ALARM_FIRED) return

        val kindName = intent.getStringExtra(AdhanAlarmScheduler.EXTRA_KIND) ?: return
        val kind = AlarmKind.entries.firstOrNull { it.name == kindName } ?: return
        val title = intent.getStringExtra(AdhanAlarmScheduler.EXTRA_TITLE).orEmpty()
        val body = intent.getStringExtra(AdhanAlarmScheduler.EXTRA_BODY).orEmpty()
        val reminderId = intent.getIntExtra(AdhanAlarmScheduler.EXTRA_REMINDER_ID, -1)
        val payload = intent.getStringExtra(AdhanAlarmScheduler.EXTRA_PAYLOAD).orEmpty()
        val isSilent = intent.getBooleanExtra(AdhanAlarmScheduler.EXTRA_SILENT, false)

        val powerManager = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        val wakeLock = powerManager.newWakeLock(
            PowerManager.PARTIAL_WAKE_LOCK,
            "awrad:adhan_receiver"
        ).apply { acquire(30_000L) }

        val pendingResult = goAsync()
        val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

        scope.launch {
            try {
                NotificationChannels.ensureAll(context)
                val userManager = context.getSystemService(Context.USER_SERVICE) as android.os.UserManager
                val isUnlocked = userManager.isUserUnlocked
                val enabled = if (isUnlocked) {
                    runCatching { prefsDataStore.current().notificationsEnabled }
                        .getOrElse { directBootStore.getLastKnownEnabled() }
                } else {
                    directBootStore.getLastKnownEnabled()
                }

                // Test alarm bypasses master gate so user can always test diagnostics
                if (kind == AlarmKind.TEST_ADHAN || enabled) {
                    val selectedAdhanKey = if (isUnlocked) {
                        runCatching { prefsDataStore.current().selectedAdhanKey }
                            .getOrElse { directBootStore.getSelectedAdhanKey() }
                    } else {
                        directBootStore.getSelectedAdhanKey()
                    }
                    when (kind) {
                        AlarmKind.PRAYER_FULL_ADHAN,
                        AlarmKind.TEST_ADHAN -> {
                            val serviceIntent = Intent(context, AdhanPlaybackService::class.java).apply {
                                action = AdhanPlaybackService.ACTION_START_ADHAN
                                putExtra(AdhanPlaybackService.EXTRA_TITLE, title)
                                putExtra(AdhanPlaybackService.EXTRA_BODY, body)
                                putExtra(AdhanPlaybackService.EXTRA_IS_TEST, kind == AlarmKind.TEST_ADHAN)
                                putExtra(AdhanPlaybackService.EXTRA_ADHAN_KEY, selectedAdhanKey)
                            }
                            try {
                                ContextCompat.startForegroundService(context, serviceIntent)
                            } catch (e: Exception) {
                                Log.e(TAG, "Foreground service start blocked; posting fallback alarm notification", e)
                                postSimpleNotification(
                                    context = context,
                                    channelId = NotificationChannels.ADHAN_ALARM,
                                    notificationId = 10_500 + (title.hashCode() and 0x03FF),
                                    title = if (kind == AlarmKind.TEST_ADHAN) title else "أذان $title",
                                    body = body,
                                    payload = payload,
                                    silent = false,
                                    isAlarmFallback = true
                                )
                            }
                        }

                        AlarmKind.PRAYER_SILENT -> {
                            postSimpleNotification(
                                context = context,
                                channelId = NotificationChannels.PRAYER_SILENT,
                                notificationId = 10_000 + (title.hashCode() and 0x0FFF),
                                title = title,
                                body = body,
                                payload = payload,
                                silent = true
                            )
                        }

                        AlarmKind.CUSTOM_REMINDER -> {
                            val targetChannel = if (isSilent) {
                                NotificationChannels.CUSTOM_REMINDERS_SILENT
                            } else {
                                NotificationChannels.CUSTOM_REMINDERS
                            }
                            postSimpleNotification(
                                context = context,
                                channelId = targetChannel,
                                notificationId = 20_000 + reminderId.coerceAtLeast(0),
                                title = title,
                                body = body,
                                payload = payload,
                                allowSnooze = true,
                                reminderId = reminderId.coerceAtLeast(0),
                                silent = isSilent
                            )
                            if (isUnlocked && reminderId >= 0 && !directBootStore.isWebManaged()) {
                                runCatching {
                                    val reminder = reminderDao.getAll().firstOrNull { it.id == reminderId }
                                    if (reminder != null && !reminder.repeatDaily) {
                                        reminderDao.setEnabled(reminderId, false)
                                    }
                                }
                            }
                        }
                    }
                }

                // Replenish the 14-day rolling window after every real alarm
                if (kind != AlarmKind.TEST_ADHAN) {
                    runCatching {
                        if (isUnlocked) {
                            scheduler.rescheduleRollingWindow()
                            scheduler.ensurePeriodicRefreshWork()
                        } else {
                            scheduler.rescheduleFromDirectBoot()
                        }
                    }.onFailure { e ->
                        Log.e(TAG, "Failed to replenish rolling window after alarm", e)
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error handling fired alarm", e)
            } finally {
                if (wakeLock.isHeld) wakeLock.release()
                pendingResult.finish()
            }
        }
    }

    private fun postSimpleNotification(
        context: Context,
        channelId: String,
        notificationId: Int,
        title: String,
        body: String,
        payload: String,
        allowSnooze: Boolean = false,
        reminderId: Int = -1,
        silent: Boolean = false,
        isAlarmFallback: Boolean = false
    ) {
        val openIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra(EXTRA_OPEN_PAYLOAD, payload)
        }
        val pi = PendingIntent.getActivity(
            context,
            notificationId,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val priority = when {
            isAlarmFallback -> NotificationCompat.PRIORITY_MAX
            silent -> NotificationCompat.PRIORITY_DEFAULT
            else -> NotificationCompat.PRIORITY_HIGH
        }
        val category = when {
            isAlarmFallback -> NotificationCompat.CATEGORY_ALARM
            allowSnooze -> NotificationCompat.CATEGORY_REMINDER
            else -> NotificationCompat.CATEGORY_EVENT
        }

        val builder = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_notification_mosque)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setAutoCancel(true)
            .setContentIntent(pi)
            .setSilent(silent)
            .setPriority(priority)
            .setCategory(category)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)

        if (!silent) {
            builder.setDefaults(NotificationCompat.DEFAULT_ALL)
        }

        if (allowSnooze) {
            val snoozeIntent = Intent(context, AdhanAlarmReceiver::class.java).apply {
                action = ACTION_SNOOZE_REMINDER
                putExtra(EXTRA_NOTIFICATION_ID, notificationId)
                putExtra(AdhanAlarmScheduler.EXTRA_REMINDER_ID, reminderId)
                putExtra(AdhanAlarmScheduler.EXTRA_TITLE, title)
                putExtra(AdhanAlarmScheduler.EXTRA_BODY, body)
                putExtra(AdhanAlarmScheduler.EXTRA_PAYLOAD, payload)
                putExtra(AdhanAlarmScheduler.EXTRA_SILENT, silent)
            }
            val snoozePi = PendingIntent.getBroadcast(
                context,
                notificationId + 30_000,
                snoozeIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            builder.addAction(0, "تأجيل ١٠ د", snoozePi)
        }

        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.notify(notificationId, builder.build())
    }

    companion object {
        private const val TAG = "AdhanAlarmReceiver"
        const val ACTION_ALARM_FIRED = "io.github.ahmedfrdk.awrad.ACTION_ALARM_FIRED"
        const val ACTION_SNOOZE_REMINDER = "io.github.ahmedfrdk.awrad.ACTION_SNOOZE_REMINDER"
        const val EXTRA_NOTIFICATION_ID = "extra_notification_id"
        const val EXTRA_OPEN_PAYLOAD = "extra_open_payload"
        const val SNOOZE_MINUTES = 10
    }
}
