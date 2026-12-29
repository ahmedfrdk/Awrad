package io.github.ahmedfrdk.awrad.domain.prayer

import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

/**
 * Pure planner that generates a deterministic rolling alarm queue.
 * - Keeps scheduled alarms well under Android's 500-alarm system limit.
 * - Respects the global master notification switch WITHOUT mutating per-prayer settings.
 * - Produces unique, stable requestCodes per date/prayer so re-scheduling is idempotent.
 */
class AdhanPlanBuilder(
    private val calculator: PrayerScheduleCalculator
) {
    fun buildPlan(
        settings: AlarmSettingsSnapshot,
        now: Instant,
        zoneId: ZoneId,
        horizonDays: Int = DEFAULT_HORIZON_DAYS
    ): List<AlarmPlanItem> {
        // Non-destructive master gate: return empty plan without changing saved preferences.
        if (!settings.notificationsEnabled) return emptyList()

        val safeHorizon = horizonDays.coerceIn(1, MAX_HORIZON_DAYS)
        val today = now.atZone(zoneId).toLocalDate()
        val plan = mutableListOf<AlarmPlanItem>()

        // 1) Rolling prayer alarms (14 days x up to 6 prayers = <= 84 alarms)
        val location = settings.location
        if (location != null) {
            for (dayOffset in 0 until safeHorizon) {
                val targetDate = today.plusDays(dayOffset.toLong())
                val schedule = calculator.calculateDay(
                    location = location,
                    date = targetDate,
                    methodOverride = settings.method,
                    madhabOverride = settings.madhab,
                    highLatOverride = settings.highLatRule,
                    offsets = settings.offsets
                )
                for (entry in schedule.entries) {
                    val mode = settings.modeFor(entry.type)
                    if (mode == PrayerAlertMode.OFF) continue
                    val allowedDays = settings.daysFor(entry.type)
                    val jsDay = targetDate.dayOfWeek.value % 7 // Sunday = 0 .. Saturday = 6
                    if (allowedDays.isNotEmpty() && jsDay !in allowedDays) continue

                    val preOffsetMin = settings.preOffsetFor(entry.type)
                    val triggerInstant = if (preOffsetMin > 0) {
                        entry.instant.minusSeconds(preOffsetMin * 60L)
                    } else {
                        entry.instant
                    }
                    if (!triggerInstant.isAfter(now)) continue

                    val kind = when {
                        entry.type == PrayerType.SUNRISE -> AlarmKind.PRAYER_SILENT
                        preOffsetMin > 0 -> AlarmKind.PRAYER_SILENT
                        mode == PrayerAlertMode.FULL_ADHAN -> AlarmKind.PRAYER_FULL_ADHAN
                        mode == PrayerAlertMode.SILENT_NOTIFICATION -> AlarmKind.PRAYER_SILENT
                        else -> continue
                    }
                    val body = when {
                        entry.type == PrayerType.SUNRISE && preOffsetMin > 0 ->
                            "بقي $preOffsetMin دقيقة على وقت الشروق"
                        entry.type == PrayerType.SUNRISE ->
                            "حان الآن وقت الشروق"
                        preOffsetMin > 0 ->
                            "بقي $preOffsetMin دقيقة على أذان ${entry.type.arabicName}"
                        else ->
                            "حان الآن موعد صلاة ${entry.type.arabicName}"
                    }

                    plan.add(
                        AlarmPlanItem(
                            requestCode = prayerRequestCode(targetDate, entry.type),
                            triggerAtMillis = triggerInstant.toEpochMilli(),
                            kind = kind,
                            title = if (entry.type == PrayerType.SUNRISE) "وقت الشروق" else entry.type.arabicName,
                            body = body,
                            prayerType = entry.type,
                            reminderId = null,
                            payload = entry.type.key
                        )
                    )
                }
            }
        }

        // 2) Custom daily, weekday-filtered & one-time reminders
        for (reminder in settings.customReminders) {
            if (!reminder.isEnabled) continue
            val time = LocalTime.of(
                reminder.hour.coerceIn(0, 23),
                reminder.minute.coerceIn(0, 59)
            )
            if (reminder.repeatDaily) {
                for (dayOffset in 0 until safeHorizon) {
                    val targetDate = today.plusDays(dayOffset.toLong())
                    val jsDay = targetDate.dayOfWeek.value % 7
                    if (reminder.daysOfWeek.isNotEmpty() && jsDay !in reminder.daysOfWeek) continue
                    val trigger = targetDate.atTime(time).atZone(zoneId).toInstant()
                    if (!trigger.isAfter(now)) continue
                    plan.add(
                        AlarmPlanItem(
                            requestCode = reminderRequestCode(reminder.id, targetDate),
                            triggerAtMillis = trigger.toEpochMilli(),
                            kind = AlarmKind.CUSTOM_REMINDER,
                            title = reminder.title,
                            body = "حان الآن موعد ${reminder.title}",
                            prayerType = null,
                            reminderId = reminder.id,
                            payload = reminder.payload,
                            silent = reminder.silent
                        )
                    )
                }
            } else {
                val explicitDate = reminder.oneShotDateIso?.let {
                    runCatching { LocalDate.parse(it) }.getOrNull()
                }
                val (targetDate, trigger) = if (explicitDate != null) {
                    val dt = explicitDate.atTime(time).atZone(zoneId).toInstant()
                    if (!dt.isAfter(now)) continue
                    explicitDate to dt
                } else {
                    var dateCandidate = today
                    var dt = dateCandidate.atTime(time).atZone(zoneId).toInstant()
                    if (!dt.isAfter(now)) {
                        dateCandidate = today.plusDays(1)
                        dt = dateCandidate.atTime(time).atZone(zoneId).toInstant()
                    }
                    dateCandidate to dt
                }
                plan.add(
                    AlarmPlanItem(
                        requestCode = reminderRequestCode(reminder.id, targetDate),
                        triggerAtMillis = trigger.toEpochMilli(),
                        kind = AlarmKind.CUSTOM_REMINDER,
                        title = reminder.title,
                        body = "حان الآن موعد ${reminder.title}",
                        prayerType = null,
                        reminderId = reminder.id,
                        payload = reminder.payload,
                        silent = reminder.silent
                    )
                )
            }
        }

        return plan
            .sortedBy { it.triggerAtMillis }
            .take(MAX_TOTAL_ALARMS)
    }

    companion object {
        const val DEFAULT_HORIZON_DAYS = 14
        const val MAX_HORIZON_DAYS = 30
        /** Conservative safety cap well below Android's 500-alarm per-app ceiling. */
        const val MAX_TOTAL_ALARMS = 200
        const val TEST_ALARM_REQUEST_CODE = 999_001

        fun prayerRequestCode(date: LocalDate, type: PrayerType): Int {
            // Range: 100_000 .. ~900_000 (unique per day-of-year & year parity)
            val dateBucket = (date.year % 10) * 400 + date.dayOfYear
            return 100_000 + dateBucket * 10 + type.sortOrder
        }

        fun reminderRequestCode(reminderId: Int, date: LocalDate): Int {
            // Range: 1_000_000 .. 2_638_369 (disjoint from prayer, snooze 950_000+, and test 999_001+)
            val safeId = (reminderId and 0x0FFF)
            val dateBucket = (date.dayOfYear % 370)
            return 1_000_000 + safeId * 400 + dateBucket
        }
    }
}
