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

        // 1) Rolling prayer alarms (5 days x up to 6 prayers x 2 incl. pre-Adhan = <= 60 alarms)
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
                    val title = if (entry.type == PrayerType.SUNRISE) "وقت الشروق" else entry.type.arabicName

                    // 1a) Optional pre-Adhan / pre-Sunrise reminder (disjoint requestCode range 200_000+)
                    if (preOffsetMin > 0) {
                        val preTrigger = entry.instant.minusSeconds(preOffsetMin * 60L)
                        if (preTrigger.isAfter(now)) {
                            val preKind = if (mode == PrayerAlertMode.SILENT_NOTIFICATION) {
                                AlarmKind.PRAYER_SILENT
                            } else {
                                AlarmKind.PRAYER_REMINDER
                            }
                            val preBody = if (entry.type == PrayerType.SUNRISE) {
                                "بقي $preOffsetMin دقيقة على وقت الشروق"
                            } else {
                                "بقي $preOffsetMin دقيقة على أذان ${entry.type.arabicName}"
                            }
                            plan.add(
                                AlarmPlanItem(
                                    requestCode = prePrayerRequestCode(targetDate, entry.type),
                                    triggerAtMillis = preTrigger.toEpochMilli(),
                                    kind = preKind,
                                    title = title,
                                    body = preBody,
                                    prayerType = entry.type,
                                    reminderId = null,
                                    payload = entry.type.key,
                                    silent = preKind == AlarmKind.PRAYER_SILENT
                                )
                            )
                        }
                    }

                    // 1b) Actual prayer / Sunrise alarm (requestCode range 100_000+)
                    if (!entry.instant.isAfter(now)) continue

                    val actualKind = when {
                        mode == PrayerAlertMode.SILENT_NOTIFICATION -> AlarmKind.PRAYER_SILENT
                        entry.type == PrayerType.SUNRISE -> AlarmKind.PRAYER_REMINDER
                        mode == PrayerAlertMode.FULL_ADHAN -> AlarmKind.PRAYER_FULL_ADHAN
                        else -> continue
                    }
                    val actualBody = if (entry.type == PrayerType.SUNRISE) {
                        "حان الآن وقت الشروق"
                    } else {
                        "حان الآن موعد صلاة ${entry.type.arabicName}"
                    }

                    plan.add(
                        AlarmPlanItem(
                            requestCode = prayerRequestCode(targetDate, entry.type),
                            triggerAtMillis = entry.instant.toEpochMilli(),
                            kind = actualKind,
                            title = title,
                            body = actualBody,
                            prayerType = entry.type,
                            reminderId = null,
                            payload = entry.type.key,
                            silent = actualKind == AlarmKind.PRAYER_SILENT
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
                            silent = reminder.silent,
                            repeatDaily = true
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
                        silent = reminder.silent,
                        repeatDaily = false
                    )
                )
            }
        }

        return plan
            .sortedBy { it.triggerAtMillis }
            .take(MAX_TOTAL_ALARMS)
    }

    companion object {
        const val DEFAULT_HORIZON_DAYS = 5
        const val MAX_HORIZON_DAYS = 30
        /** Conservative safety cap well below Android's 500-alarm per-app ceiling. */
        const val MAX_TOTAL_ALARMS = 100
        const val TEST_ALARM_REQUEST_CODE = 999_001

        fun prayerRequestCode(date: LocalDate, type: PrayerType): Int {
            // Range: 100_010 .. 139_665 (unique per day-of-year & year parity)
            val dateBucket = (date.year % 10) * 400 + date.dayOfYear
            return 100_000 + dateBucket * 10 + type.sortOrder
        }

        fun prePrayerRequestCode(date: LocalDate, type: PrayerType): Int {
            // Range: 200_010 .. 239_665 (disjoint from actual prayer 100_000+, snooze 950_000+, test 999_001+, reminder 1_000_000+)
            val dateBucket = (date.year % 10) * 400 + date.dayOfYear
            return 200_000 + dateBucket * 10 + type.sortOrder
        }

        fun reminderRequestCode(reminderId: Int, date: LocalDate): Int {
            // Range: 1_000_000 .. 2_638_369 (disjoint from prayer, pre-prayer, snooze 950_000+, and test 999_001+)
            val safeId = (reminderId and 0x0FFF)
            val dateBucket = (date.dayOfYear % 370)
            return 1_000_000 + safeId * 400 + dateBucket
        }
    }
}
