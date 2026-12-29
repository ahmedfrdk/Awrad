package io.github.ahmedfrdk.awrad.core.alarm

import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.PowerManager
import android.os.UserManager
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import dagger.hilt.android.AndroidEntryPoint
import io.github.ahmedfrdk.awrad.MainActivity
import io.github.ahmedfrdk.awrad.R
import io.github.ahmedfrdk.awrad.core.data.db.CustomReminderDao
import io.github.ahmedfrdk.awrad.core.data.prefs.UserPreferencesDataStore
import io.github.ahmedfrdk.awrad.domain.prayer.AlarmKind
import io.github.ahmedfrdk.awrad.feature.prayer.FullScreenAlarmActivity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.time.LocalDate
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
        val hasRepeatDailyExtra = intent.hasExtra(AdhanAlarmScheduler.EXTRA_REPEAT_DAILY)
        val repeatDailyExtra = intent.getBooleanExtra(AdhanAlarmScheduler.EXTRA_REPEAT_DAILY, true)

        // Start AdhanPlaybackService immediately from onReceive without waiting on DataStore/Room I/O.
        if (kind == AlarmKind.PRAYER_FULL_ADHAN || kind == AlarmKind.TEST_ADHAN) {
            NotificationChannels.ensureAll(context)
            val shouldStartAdhan = kind == AlarmKind.TEST_ADHAN || directBootStore.getLastKnownEnabled()
            if (shouldStartAdhan) {
                val selectedAdhanKey = directBootStore.getSelectedAdhanKey()
                startAdhanServiceOrFallback(
                    context = context,
                    kind = kind,
                    title = title,
                    body = body,
                    payload = payload,
                    selectedAdhanKey = selectedAdhanKey
                )
            }
            if (kind == AlarmKind.TEST_ADHAN) {
                return
            }
        }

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
                val userManager = context.getSystemService(Context.USER_SERVICE) as UserManager
                val isUnlocked = userManager.isUserUnlocked
                val enabled = if (isUnlocked && !directBootStore.isWebManaged()) {
                    runCatching { prefsDataStore.current().notificationsEnabled }
                        .getOrElse { directBootStore.getLastKnownEnabled() }
                } else {
                    directBootStore.getLastKnownEnabled()
                }

                if (enabled) {
                    when (kind) {
                        AlarmKind.PRAYER_FULL_ADHAN,
                        AlarmKind.TEST_ADHAN -> {
                            // Already started synchronously in onReceive for immediate playback.
                        }

                        AlarmKind.PRAYER_REMINDER -> {
                            postSimpleNotification(
                                context = context,
                                channelId = NotificationChannels.PRAYER_REMINDER,
                                notificationId = 11_000 + (title.hashCode() and 0x0FFF),
                                title = title,
                                body = body,
                                payload = payload,
                                silent = false
                            )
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
                            val isSmartWirdCompleted =
                                payload == "ورد القرآن" &&
                                    directBootStore.getWirdCompletedDateIso() == LocalDate.now().toString()

                            if (!isSmartWirdCompleted) {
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
                            } else {
                                Log.d(TAG, "Skipping smart Wird reminder; today's goal is already met")
                            }

                            if (reminderId >= 0 && reminderId != TEST_REMINDER_ID) {
                                if (directBootStore.isWebManaged()) {
                                    val repeatDaily = if (hasRepeatDailyExtra) {
                                        repeatDailyExtra
                                    } else {
                                        directBootStore.loadWebReminders()
                                            .firstOrNull { it.id == reminderId }
                                            ?.repeatDaily ?: true
                                    }
                                    if (!repeatDaily) {
                                        directBootStore.disableWebReminder(reminderId)
                                    }
                                } else if (isUnlocked) {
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
                }

                // Defer rolling-window replenishment to WorkManager so BroadcastReceiver finishes quickly.
                if (kind != AlarmKind.TEST_ADHAN) {
                    scheduler.enqueueOneTimeRefresh()
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error handling fired alarm", e)
            } finally {
                if (wakeLock.isHeld) wakeLock.release()
                pendingResult.finish()
            }
        }
    }

    private fun startAdhanServiceOrFallback(
        context: Context,
        kind: AlarmKind,
        title: String,
        body: String,
        payload: String,
        selectedAdhanKey: String
    ) {
        val isTest = kind == AlarmKind.TEST_ADHAN
        val serviceIntent = Intent(context, AdhanPlaybackService::class.java).apply {
            action = AdhanPlaybackService.ACTION_START_ADHAN
            putExtra(AdhanPlaybackService.EXTRA_TITLE, title)
            putExtra(AdhanPlaybackService.EXTRA_BODY, body)
            putExtra(AdhanPlaybackService.EXTRA_IS_TEST, isTest)
            putExtra(AdhanPlaybackService.EXTRA_ADHAN_KEY, selectedAdhanKey)
        }
        try {
            ContextCompat.startForegroundService(context, serviceIntent)
        } catch (e: Exception) {
            Log.e(TAG, "Foreground service start blocked; posting audible fallback alarm notification", e)
            postSimpleNotification(
                context = context,
                channelId = NotificationChannels.ADHAN_ALARM_FALLBACK,
                notificationId = 10_500 + (title.hashCode() and 0x03FF),
                title = if (isTest) title else "أذان $title",
                body = body,
                payload = payload,
                silent = false,
                isAlarmFallback = true,
                isTestAlarm = isTest
            )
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
        isAlarmFallback: Boolean = false,
        isTestAlarm: Boolean = false
    ) {
        val openIntent = if (isAlarmFallback) {
            Intent(context, FullScreenAlarmActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                putExtra(FullScreenAlarmActivity.EXTRA_PRAYER_NAME, title)
                putExtra(FullScreenAlarmActivity.EXTRA_IS_TEST, isTestAlarm)
            }
        } else {
            Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                putExtra(EXTRA_OPEN_PAYLOAD, payload)
            }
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

        if (isAlarmFallback) {
            builder.setFullScreenIntent(pi, true)
        } else if (!silent) {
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
        private const val TEST_REMINDER_ID = 9999
        const val ACTION_ALARM_FIRED = "io.github.ahmedfrdk.awrad.ACTION_ALARM_FIRED"
        const val ACTION_SNOOZE_REMINDER = "io.github.ahmedfrdk.awrad.ACTION_SNOOZE_REMINDER"
        const val EXTRA_NOTIFICATION_ID = "extra_notification_id"
        const val EXTRA_OPEN_PAYLOAD = "extra_open_payload"
        const val SNOOZE_MINUTES = 10
    }
}
