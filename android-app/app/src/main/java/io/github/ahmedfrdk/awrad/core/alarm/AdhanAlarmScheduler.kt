package io.github.ahmedfrdk.awrad.core.alarm

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.util.Log
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import dagger.hilt.android.qualifiers.ApplicationContext
import io.github.ahmedfrdk.awrad.MainActivity
import io.github.ahmedfrdk.awrad.core.data.db.CustomReminderDao
import io.github.ahmedfrdk.awrad.core.data.db.ScheduledAlarmDao
import io.github.ahmedfrdk.awrad.core.data.db.ScheduledAlarmEntity
import io.github.ahmedfrdk.awrad.core.data.prefs.UserPreferencesDataStore
import io.github.ahmedfrdk.awrad.domain.prayer.AdhanPlanBuilder
import io.github.ahmedfrdk.awrad.domain.prayer.AlarmKind
import io.github.ahmedfrdk.awrad.domain.prayer.AlarmPlanItem
import io.github.ahmedfrdk.awrad.domain.prayer.AlarmSettingsSnapshot
import io.github.ahmedfrdk.awrad.domain.prayer.CustomReminder
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.time.Instant
import java.time.ZoneId
import java.util.concurrent.TimeUnit
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AdhanAlarmScheduler @Inject constructor(
    @ApplicationContext private val context: Context,
    private val alarmManager: AlarmManager,
    private val planBuilder: AdhanPlanBuilder,
    private val prefsDataStore: UserPreferencesDataStore,
    private val reminderDao: CustomReminderDao,
    private val scheduledAlarmDao: ScheduledAlarmDao,
    private val directBootStore: DirectBootStore
) {
    private val scheduleMutex = Mutex()
    private val syncScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    data class SyncResult(
        val ok: Boolean,
        val scheduledCount: Int,
        val nextTriggerMillis: Long,
        val nextTitle: String,
        val error: String?
    )

    /**
     * Persists web-synced prayer settings & reminders on an application-scoped coroutine
     * (surviving Activity destruction) and immediately rebuilds the rolling alarm queue.
     */
    fun submitWebSync(
        notificationsEnabled: Boolean,
        location: io.github.ahmedfrdk.awrad.domain.prayer.PrayerLocation?,
        method: io.github.ahmedfrdk.awrad.domain.prayer.PrayerCalculationMethod,
        madhab: io.github.ahmedfrdk.awrad.domain.prayer.AsrMadhab,
        highLatRule: io.github.ahmedfrdk.awrad.domain.prayer.HighLatRule,
        offsets: io.github.ahmedfrdk.awrad.domain.prayer.PrayerMinuteOffsets,
        modes: Map<io.github.ahmedfrdk.awrad.domain.prayer.PrayerType, io.github.ahmedfrdk.awrad.domain.prayer.PrayerAlertMode>,
        selectedAdhanKey: String,
        hijriOffsetDays: Int,
        prayerOffsetsBefore: Map<io.github.ahmedfrdk.awrad.domain.prayer.PrayerType, Int>,
        prayerDays: Map<io.github.ahmedfrdk.awrad.domain.prayer.PrayerType, Set<Int>>,
        reminders: List<CustomReminder>,
        wirdCompletedDateIso: String? = null,
        onComplete: ((SyncResult) -> Unit)? = null
    ) {
        syncScope.launch {
            val result = scheduleMutex.withLock {
                try {
                    val dataStoreError = runCatching {
                        prefsDataStore.applyWebSync(
                            notificationsEnabled = notificationsEnabled,
                            location = location,
                            method = method,
                            madhab = madhab,
                            highLatRule = highLatRule,
                            offsets = offsets,
                            prayerModes = modes,
                            hijriOffsetDays = hijriOffsetDays,
                            selectedAdhanKey = selectedAdhanKey
                        )
                    }.exceptionOrNull()

                    if (dataStoreError != null) {
                        Log.w(TAG, "Atomic DataStore web sync failed; continuing with DirectBootStore", dataStoreError)
                    }

                    val effectiveLocation = location
                        ?: runCatching { prefsDataStore.current().location }.getOrNull()
                        ?: directBootStore.loadSnapshot()?.location

                    directBootStore.saveSnapshot(
                        notificationsEnabled = notificationsEnabled,
                        location = effectiveLocation,
                        method = method,
                        madhab = madhab,
                        highLatRule = highLatRule,
                        offsets = offsets,
                        modes = modes,
                        selectedAdhanKey = selectedAdhanKey,
                        hijriOffsetDays = hijriOffsetDays,
                        prayerOffsetsBefore = prayerOffsetsBefore,
                        prayerDays = prayerDays
                    )
                    directBootStore.saveWebReminders(reminders)
                    directBootStore.saveWirdCompletedDateIso(wirdCompletedDateIso)

                    val directSnapshot = AlarmSettingsSnapshot(
                        notificationsEnabled = notificationsEnabled,
                        location = effectiveLocation,
                        method = method,
                        madhab = madhab,
                        highLatRule = highLatRule,
                        offsets = offsets,
                        prayerModes = modes,
                        customReminders = reminders,
                        hijriOffsetDays = hijriOffsetDays,
                        selectedAdhanKey = selectedAdhanKey,
                        prayerOffsetsBefore = prayerOffsetsBefore,
                        prayerDays = prayerDays
                    )

                    val syncRes = rescheduleSnapshotLocked(
                        snapshot = directSnapshot,
                        now = Instant.now(),
                        zoneId = ZoneId.systemDefault(),
                        updateDirectBootMirror = false
                    )
                    ensurePeriodicRefreshWork()
                    runCatching {
                        io.github.ahmedfrdk.awrad.feature.widget.AwradNextPrayerWidgetProvider.requestUpdate(context)
                    }
                    syncRes
                } catch (e: Exception) {
                    val message = e.message ?: e.javaClass.simpleName
                    Log.e(TAG, "submitWebSync failed", e)
                    directBootStore.saveSyncDiagnostics(
                        scheduledCount = 0,
                        nextTriggerMillis = 0L,
                        nextTitle = "",
                        lastSyncAtMillis = System.currentTimeMillis(),
                        lastError = message,
                        exactAlarmsAtSync = canScheduleExact()
                    )
                    SyncResult(ok = false, scheduledCount = 0, nextTriggerMillis = 0L, nextTitle = "", error = message)
                }
            }
            onComplete?.invoke(result)
        }
    }

    /**
     * Rebuilds and commits the 5-day rolling alarm window.
     * Serialized via Mutex so concurrent triggers (boot, app launch, alarm receiver, web sync)
     * never cancel each other's alarms. Decoupled from Room/WorkManager so secondary storage
     * errors can never stop AlarmManager scheduling.
     */
    suspend fun rescheduleRollingWindow(
        now: Instant = Instant.now(),
        zoneId: ZoneId = ZoneId.systemDefault()
    ): Int = withContext(Dispatchers.IO) {
        scheduleMutex.withLock {
            rescheduleRollingWindowLocked(now, zoneId).scheduledCount
        }
    }

    private suspend fun rescheduleRollingWindowLocked(
        now: Instant,
        zoneId: ZoneId
    ): SyncResult {
        val prefs = runCatching { prefsDataStore.current() }.getOrNull()
        val directSnapshot = directBootStore.loadSnapshot()

        val reminders = if (directBootStore.isWebManaged()) {
            directBootStore.loadWebReminders()
        } else {
            runCatching {
                reminderDao.getAll().map {
                    CustomReminder(
                        id = it.id,
                        title = it.title,
                        hour = it.hour,
                        minute = it.minute,
                        repeatDaily = it.repeatDaily,
                        isEnabled = it.isEnabled,
                        payload = it.payload
                    )
                }
            }.getOrDefault(emptyList())
        }

        val snapshot = if (directBootStore.isWebManaged() && directSnapshot != null) {
            // When managed by the web shell, DirectBootStore is the committed atomic source of truth.
            directSnapshot.copy(customReminders = reminders)
        } else if (prefs != null) {
            AlarmSettingsSnapshot(
                notificationsEnabled = prefs.notificationsEnabled,
                location = prefs.location ?: directSnapshot?.location,
                method = prefs.method,
                madhab = prefs.madhab,
                highLatRule = prefs.highLatRule,
                offsets = prefs.offsets,
                prayerModes = prefs.prayerModes,
                customReminders = reminders,
                hijriOffsetDays = prefs.hijriOffsetDays,
                selectedAdhanKey = prefs.selectedAdhanKey,
                prayerOffsetsBefore = directBootStore.loadPrayerPreOffsets(),
                prayerDays = directBootStore.loadPrayerDays()
            )
        } else if (directSnapshot != null) {
            directSnapshot.copy(customReminders = reminders)
        } else {
            val err = "لا توجد إعدادات مواقيت محفوظة بعد"
            directBootStore.saveSyncDiagnostics(
                scheduledCount = 0,
                nextTriggerMillis = 0L,
                nextTitle = "",
                lastSyncAtMillis = now.toEpochMilli(),
                lastError = err,
                exactAlarmsAtSync = canScheduleExact()
            )
            return SyncResult(ok = false, scheduledCount = 0, nextTriggerMillis = 0L, nextTitle = "", error = err)
        }

        return rescheduleSnapshotLocked(
            snapshot = snapshot,
            now = now,
            zoneId = zoneId,
            updateDirectBootMirror = true
        )
    }

    private suspend fun rescheduleSnapshotLocked(
        snapshot: AlarmSettingsSnapshot,
        now: Instant,
        zoneId: ZoneId,
        updateDirectBootMirror: Boolean
    ): SyncResult {
        if (updateDirectBootMirror) {
            runCatching {
                directBootStore.saveSnapshot(
                    notificationsEnabled = snapshot.notificationsEnabled,
                    location = snapshot.location,
                    method = snapshot.method,
                    madhab = snapshot.madhab,
                    highLatRule = snapshot.highLatRule,
                    offsets = snapshot.offsets,
                    modes = snapshot.prayerModes,
                    selectedAdhanKey = snapshot.selectedAdhanKey,
                    hijriOffsetDays = snapshot.hijriOffsetDays,
                    prayerOffsetsBefore = snapshot.prayerOffsetsBefore,
                    prayerDays = snapshot.prayerDays
                )
            }
        }

        val planResult = runCatching { planBuilder.buildPlan(snapshot, now, zoneId) }
        val plan = planResult.getOrElse { e ->
            val err = "تعذر حساب جدول المنبهات: ${e.message ?: e.javaClass.simpleName}"
            Log.e(TAG, err, e)
            directBootStore.saveSyncDiagnostics(
                scheduledCount = 0,
                nextTriggerMillis = 0L,
                nextTitle = "",
                lastSyncAtMillis = now.toEpochMilli(),
                lastError = err,
                exactAlarmsAtSync = canScheduleExact()
            )
            return SyncResult(ok = false, scheduledCount = 0, nextTriggerMillis = 0L, nextTitle = "", error = err)
        }

        val roomOldCodes = runCatching { scheduledAlarmDao.getAll().map { it.requestCode } }
            .getOrDefault(emptyList())
        val previousCodes = (roomOldCodes + directBootStore.getSavedRequestCodes()).toSet()

        val canExact = canScheduleExact()
        val minTriggerMs = System.currentTimeMillis() + 500L
        val scheduledEntities = mutableListOf<ScheduledAlarmEntity>()
        val activeCodes = mutableSetOf<Int>()
        var firstError: String? = null
        var nextItem: AlarmPlanItem? = null

        for (item in plan) {
            if (item.triggerAtMillis <= minTriggerMs) continue
            val attempt = runCatching { scheduleItem(item, canExact) }
            if (attempt.isSuccess) {
                activeCodes.add(item.requestCode)
                if (nextItem == null || item.triggerAtMillis < nextItem.triggerAtMillis) {
                    nextItem = item
                }
                scheduledEntities.add(
                    ScheduledAlarmEntity(
                        requestCode = item.requestCode,
                        triggerAtMillis = item.triggerAtMillis,
                        kind = item.kind.name,
                        title = item.title,
                        body = item.body,
                        prayerKey = item.prayerType?.key,
                        reminderId = item.reminderId,
                        payload = item.payload
                    )
                )
            } else {
                val err = attempt.exceptionOrNull()
                if (firstError == null) {
                    firstError = err?.message ?: err?.javaClass?.simpleName ?: "schedule error"
                }
                Log.e(TAG, "Failed to schedule item ${item.kind} rc=${item.requestCode}", err)
            }
        }

        // Cancel only obsolete alarms that are no longer in the new active plan so we never create
        // a blank gap while replacing active alarms with FLAG_UPDATE_CURRENT.
        val staleCodes = previousCodes - activeCodes
        for (code in staleCodes) {
            runCatching { cancelPendingIntent(code) }
        }

        directBootStore.saveActiveRequestCodes(activeCodes)

        val finalError = when {
            firstError != null -> firstError
            snapshot.notificationsEnabled && snapshot.location == null && scheduledEntities.isEmpty() ->
                "لم يتم تحديد الموقع الجغرافي"
            else -> ""
        }

        directBootStore.saveSyncDiagnostics(
            scheduledCount = scheduledEntities.size,
            nextTriggerMillis = nextItem?.triggerAtMillis ?: 0L,
            nextTitle = nextItem?.let {
                when (it.kind) {
                    AlarmKind.PRAYER_FULL_ADHAN -> "أذان ${it.title}"
                    AlarmKind.PRAYER_REMINDER -> it.title
                    AlarmKind.PRAYER_SILENT -> it.title
                    else -> it.title
                }
            }.orEmpty(),
            lastSyncAtMillis = System.currentTimeMillis(),
            lastError = finalError,
            exactAlarmsAtSync = canExact
        )

        // Room mirror & timestamp are best-effort and must never fail AlarmManager scheduling.
        runCatching {
            scheduledAlarmDao.clearAll()
            if (scheduledEntities.isNotEmpty()) {
                scheduledAlarmDao.insertAll(scheduledEntities)
            }
        }.onFailure { e ->
            Log.w(TAG, "Failed to update Room scheduled_alarms mirror", e)
        }
        runCatching {
            prefsDataStore.setLastAlarmRefreshMillis(now.toEpochMilli())
        }
        runCatching {
            io.github.ahmedfrdk.awrad.feature.widget.AwradNextPrayerWidgetProvider.requestUpdate(context)
        }

        Log.d(
            TAG,
            "Scheduled ${scheduledEntities.size} rolling alarms (staleCancelled=${staleCodes.size}, exact=$canExact, next=${nextItem?.title})"
        )
        return SyncResult(
            ok = firstError == null,
            scheduledCount = scheduledEntities.size,
            nextTriggerMillis = nextItem?.triggerAtMillis ?: 0L,
            nextTitle = nextItem?.let {
                if (it.kind == AlarmKind.PRAYER_FULL_ADHAN) "أذان ${it.title}" else it.title
            }.orEmpty(),
            error = finalError.ifBlank { null }
        )
    }

    /**
     * Reschedules prayer alarms using only device-protected DirectBootStore.
     * Safe to invoke during LOCKED_BOOT_COMPLETED before credential-encrypted storage is unlocked.
     */
    fun rescheduleFromDirectBoot(
        now: Instant = Instant.now(),
        zoneId: ZoneId = ZoneId.systemDefault()
    ): Int {
        if (!scheduleMutex.tryLock()) return 0
        return try {
            val snapshot = directBootStore.loadSnapshot() ?: return 0
            val plan = runCatching { planBuilder.buildPlan(snapshot, now, zoneId) }.getOrElse { e ->
                Log.e(TAG, "DirectBoot buildPlan failed", e)
                return 0
            }
            val canExact = canScheduleExact()
            val minTriggerMs = System.currentTimeMillis() + 500L
            val previousCodes = directBootStore.getSavedRequestCodes()
            val activeCodes = mutableSetOf<Int>()
            var nextItem: AlarmPlanItem? = null

            for (item in plan) {
                if (item.triggerAtMillis <= minTriggerMs) continue
                if (runCatching { scheduleItem(item, canExact) }.isSuccess) {
                    activeCodes.add(item.requestCode)
                    if (nextItem == null || item.triggerAtMillis < nextItem.triggerAtMillis) {
                        nextItem = item
                    }
                }
            }
            for (code in previousCodes - activeCodes) {
                runCatching { cancelPendingIntent(code) }
            }
            directBootStore.saveActiveRequestCodes(activeCodes)
            directBootStore.saveSyncDiagnostics(
                scheduledCount = activeCodes.size,
                nextTriggerMillis = nextItem?.triggerAtMillis ?: 0L,
                nextTitle = nextItem?.let {
                    if (it.kind == AlarmKind.PRAYER_FULL_ADHAN) "أذان ${it.title}" else it.title
                }.orEmpty(),
                lastSyncAtMillis = System.currentTimeMillis(),
                lastError = "",
                exactAlarmsAtSync = canExact
            )
            Log.d(TAG, "DirectBoot scheduled ${activeCodes.size} prayer alarms (exact=$canExact)")
            activeCodes.size
        } finally {
            scheduleMutex.unlock()
        }
    }

    /** Schedules a diagnostic test Adhan alarm N seconds from now. */
    fun scheduleTestAdhan(delaySeconds: Int = 30) {
        val triggerAt = System.currentTimeMillis() + delaySeconds * 1000L
        val item = AlarmPlanItem(
            requestCode = AdhanPlanBuilder.TEST_ALARM_REQUEST_CODE,
            triggerAtMillis = triggerAt,
            kind = AlarmKind.TEST_ADHAN,
            title = "اختبار الأذان",
            body = "تم تشغيل منبه الاختبار بنجاح",
            prayerType = null,
            reminderId = null,
            payload = "TEST"
        )
        scheduleItem(item, canScheduleExact())
    }

    fun cancelTestAdhan() {
        cancelPendingIntent(AdhanPlanBuilder.TEST_ALARM_REQUEST_CODE)
    }

    /** Schedules a one-shot test custom reminder N seconds from now (with snooze & deep-link). */
    fun scheduleTestReminder(delaySeconds: Int = 5) {
        val triggerAt = System.currentTimeMillis() + delaySeconds.coerceIn(3, 60) * 1000L
        val item = AlarmPlanItem(
            requestCode = TEST_REMINDER_REQUEST_CODE,
            triggerAtMillis = triggerAt,
            kind = AlarmKind.CUSTOM_REMINDER,
            title = "تنبيه تجريبي — أوراد",
            body = "التنبيهات المخصصة تعمل بنجاح. اضغط لفتح أذكار الصباح.",
            prayerType = null,
            reminderId = 9999,
            payload = "أذكار الصباح",
            silent = false,
            repeatDaily = false
        )
        scheduleItem(item, canScheduleExact())
    }

    /** Schedules a snoozed custom reminder N minutes from now. */
    fun scheduleSnoozeReminder(
        notificationId: Int,
        reminderId: Int,
        title: String,
        body: String,
        payload: String,
        silent: Boolean,
        delayMinutes: Int = 10
    ) {
        val triggerAt = System.currentTimeMillis() + delayMinutes.coerceIn(1, 60) * 60_000L
        val snoozeCode = SNOOZE_REQUEST_CODE_BASE + (notificationId and 0x0FFF)
        val item = AlarmPlanItem(
            requestCode = snoozeCode,
            triggerAtMillis = triggerAt,
            kind = AlarmKind.CUSTOM_REMINDER,
            title = title,
            body = body,
            prayerType = null,
            reminderId = reminderId,
            payload = payload,
            silent = silent,
            repeatDaily = false
        )
        scheduleItem(item, canScheduleExact())
    }

    /** Registers the 12-hour WorkManager safety-net job that keeps the 5-day queue full. */
    fun ensurePeriodicRefreshWork() {
        runCatching {
            val workRequest = PeriodicWorkRequestBuilder<RescheduleAlarmsWorker>(
                12, TimeUnit.HOURS,
                1, TimeUnit.HOURS
            ).build()

            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                UNIQUE_WORK_NAME,
                ExistingPeriodicWorkPolicy.KEEP,
                workRequest
            )
        }.onFailure { e ->
            Log.w(TAG, "Failed to enqueue periodic alarm refresh work", e)
        }
    }

    /** Enqueues a deferred one-time WorkManager refresh after an alarm fires (keeps Receiver fast). */
    fun enqueueOneTimeRefresh() {
        runCatching {
            val request = OneTimeWorkRequestBuilder<RescheduleAlarmsWorker>().build()
            WorkManager.getInstance(context).enqueueUniqueWork(
                UNIQUE_ONE_TIME_REFRESH_NAME,
                ExistingWorkPolicy.KEEP,
                request
            )
        }.onFailure { e ->
            Log.w(TAG, "Failed to enqueue one-time alarm refresh work", e)
        }
    }

    fun canScheduleExact(): Boolean =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            alarmManager.canScheduleExactAlarms()
        } else {
            true
        }

    private fun scheduleItem(item: AlarmPlanItem, canExact: Boolean) {
        val triggerIntent = Intent(context, AdhanAlarmReceiver::class.java).apply {
            action = AdhanAlarmReceiver.ACTION_ALARM_FIRED
            putExtra(EXTRA_REQUEST_CODE, item.requestCode)
            putExtra(EXTRA_KIND, item.kind.name)
            putExtra(EXTRA_TITLE, item.title)
            putExtra(EXTRA_BODY, item.body)
            putExtra(EXTRA_REMINDER_ID, item.reminderId ?: -1)
            putExtra(EXTRA_PAYLOAD, item.payload)
            putExtra(EXTRA_SILENT, item.silent)
            putExtra(EXTRA_REPEAT_DAILY, item.repeatDaily)
        }

        var activePendingIntent = PendingIntent.getBroadcast(
            context,
            item.requestCode,
            triggerIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        try {
            if (item.kind == AlarmKind.PRAYER_FULL_ADHAN || item.kind == AlarmKind.TEST_ADHAN) {
                if (canExact) {
                    val launchIntent = Intent(context, MainActivity::class.java).apply {
                        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                    }
                    val showIntent = PendingIntent.getActivity(
                        context,
                        item.requestCode,
                        launchIntent,
                        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                    )
                    alarmManager.setAlarmClock(
                        AlarmManager.AlarmClockInfo(item.triggerAtMillis, showIntent),
                        activePendingIntent
                    )
                } else {
                    alarmManager.setAndAllowWhileIdle(
                        AlarmManager.RTC_WAKEUP,
                        item.triggerAtMillis,
                        activePendingIntent
                    )
                }
            } else {
                // Cancel any prior AlarmClock PendingIntent sharing this requestCode (e.g. when a prayer
                // switches from Full Adhan to a Pre-Adhan or Silent reminder) to prevent OEM ghost alarms.
                runCatching { cancelPendingIntent(item.requestCode) }
                activePendingIntent = PendingIntent.getBroadcast(
                    context,
                    item.requestCode,
                    triggerIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
                if (canExact) {
                    alarmManager.setExactAndAllowWhileIdle(
                        AlarmManager.RTC_WAKEUP,
                        item.triggerAtMillis,
                        activePendingIntent
                    )
                } else {
                    alarmManager.setAndAllowWhileIdle(
                        AlarmManager.RTC_WAKEUP,
                        item.triggerAtMillis,
                        activePendingIntent
                    )
                }
            }
        } catch (se: SecurityException) {
            Log.w(TAG, "Exact alarm denied, falling back to inexact alarm", se)
            alarmManager.setAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP,
                item.triggerAtMillis,
                activePendingIntent
            )
        }
    }

    private fun cancelPendingIntent(requestCode: Int) {
        val intent = Intent(context, AdhanAlarmReceiver::class.java).apply {
            action = AdhanAlarmReceiver.ACTION_ALARM_FIRED
        }
        val pi = PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
        )
        if (pi != null) {
            alarmManager.cancel(pi)
            pi.cancel()
        }
    }

    companion object {
        private const val TAG = "AdhanAlarmScheduler"
        const val UNIQUE_WORK_NAME = "awrad_rolling_alarm_refresh"
        const val UNIQUE_ONE_TIME_REFRESH_NAME = "awrad_alarm_refresh_after_fire"
        const val EXTRA_REQUEST_CODE = "extra_request_code"
        const val EXTRA_KIND = "extra_kind"
        const val EXTRA_TITLE = "extra_title"
        const val EXTRA_BODY = "extra_body"
        const val EXTRA_REMINDER_ID = "extra_reminder_id"
        const val EXTRA_PAYLOAD = "extra_payload"
        const val EXTRA_SILENT = "extra_silent"
        const val EXTRA_REPEAT_DAILY = "extra_repeat_daily"
        const val TEST_REMINDER_REQUEST_CODE = 999_002
        const val SNOOZE_REQUEST_CODE_BASE = 950_000
    }
}
