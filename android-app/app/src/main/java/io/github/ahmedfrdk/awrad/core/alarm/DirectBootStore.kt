package io.github.ahmedfrdk.awrad.core.alarm

import android.content.Context
import dagger.hilt.android.qualifiers.ApplicationContext
import io.github.ahmedfrdk.awrad.domain.prayer.AsrMadhab
import io.github.ahmedfrdk.awrad.domain.prayer.CustomReminder
import io.github.ahmedfrdk.awrad.domain.prayer.HighLatRule
import io.github.ahmedfrdk.awrad.domain.prayer.PrayerAlertMode
import io.github.ahmedfrdk.awrad.domain.prayer.PrayerCalculationMethod
import io.github.ahmedfrdk.awrad.domain.prayer.PrayerLocation
import io.github.ahmedfrdk.awrad.domain.prayer.PrayerMinuteOffsets
import io.github.ahmedfrdk.awrad.domain.prayer.PrayerType
import org.json.JSONArray
import org.json.JSONObject
import javax.inject.Inject
import javax.inject.Singleton

/**
 * Mirrors essential alarm config into Device Protected Storage so LOCKED_BOOT_COMPLETED
 * can reschedule Adhan alarms (and the home-screen widget) immediately after reboot
 * before the user unlocks the phone.
 */
@Singleton
class DirectBootStore @Inject constructor(
    @ApplicationContext context: Context
) {
    private val prefs = context.createDeviceProtectedStorageContext()
        .getSharedPreferences("awrad_direct_boot", Context.MODE_PRIVATE)

    fun saveSnapshot(
        notificationsEnabled: Boolean,
        location: PrayerLocation?,
        method: PrayerCalculationMethod,
        madhab: AsrMadhab,
        highLatRule: HighLatRule,
        offsets: PrayerMinuteOffsets,
        modes: Map<PrayerType, PrayerAlertMode>,
        selectedAdhanKey: String,
        hijriOffsetDays: Int = prefs.getInt("hijri_offset", 0),
        prayerOffsetsBefore: Map<PrayerType, Int> = loadPrayerPreOffsets(),
        prayerDays: Map<PrayerType, Set<Int>> = loadPrayerDays()
    ) {
        prefs.edit().apply {
            putBoolean("enabled", notificationsEnabled)
            putBoolean("has_loc", location != null)
            if (location != null) {
                putString("lat", location.latitude.toString())
                putString("lng", location.longitude.toString())
                putString("display", location.displayName)
                putString("country", location.countryName)
                putString("iso", location.isoCode)
            }
            putString("method", method.name)
            putString("madhab", madhab.name)
            putString("high_lat", highLatRule.name)
            putString("adhan_key", selectedAdhanKey)
            putInt("hijri_offset", hijriOffsetDays.coerceIn(-3, 3))
            for (type in PrayerType.entries) {
                putInt("offset_${type.key}", offsets.forPrayer(type))
                putString("mode_${type.key}", (modes[type] ?: PrayerAlertMode.OFF).name)
                putInt("pre_offset_${type.key}", (prayerOffsetsBefore[type] ?: 0).coerceIn(0, 60))
                val days = prayerDays[type].orEmpty()
                putString("days_${type.key}", days.sorted().joinToString(","))
            }
            commit()
        }
    }

    fun saveWebReminders(reminders: List<CustomReminder>) {
        val arr = JSONArray()
        for (r in reminders) {
            val obj = JSONObject().apply {
                put("id", r.id)
                put("title", r.title)
                put("hour", r.hour)
                put("minute", r.minute)
                put("repeatDaily", r.repeatDaily)
                put("isEnabled", r.isEnabled)
                put("payload", r.payload)
                val daysArr = JSONArray()
                for (d in r.daysOfWeek.sorted()) daysArr.put(d)
                put("daysOfWeek", daysArr)
                val cleanDate = r.oneShotDateIso?.trim()?.takeIf { it.isNotEmpty() && !it.equals("null", ignoreCase = true) }
                if (cleanDate != null) {
                    put("oneShotDateIso", cleanDate)
                }
                put("silent", r.silent)
            }
            arr.put(obj)
        }
        prefs.edit()
            .putBoolean("web_managed", true)
            .putString("web_reminders_json", arr.toString())
            .commit()
    }

    fun isWebManaged(): Boolean = prefs.getBoolean("web_managed", false)

    fun disableWebReminder(reminderId: Int) {
        val current = loadWebReminders()
        if (current.isEmpty()) return
        var changed = false
        val updated = current.map { r ->
            if (r.id == reminderId && r.isEnabled) {
                changed = true
                r.copy(isEnabled = false)
            } else {
                r
            }
        }
        if (changed) {
            saveWebReminders(updated)
        }
    }

    fun saveWirdCompletedDateIso(dateIso: String?) {
        val clean = dateIso?.trim()?.takeIf { it.isNotEmpty() && !it.equals("null", ignoreCase = true) }
        prefs.edit().apply {
            if (clean != null) {
                putString("wird_completed_date_iso", clean)
            } else {
                remove("wird_completed_date_iso")
            }
            commit()
        }
    }

    fun getWirdCompletedDateIso(): String =
        prefs.getString("wird_completed_date_iso", "").orEmpty()

    fun loadWebReminders(): List<CustomReminder> {
        val raw = prefs.getString("web_reminders_json", null) ?: return emptyList()
        return runCatching {
            val arr = JSONArray(raw)
            val result = mutableListOf<CustomReminder>()
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                val daysSet = mutableSetOf<Int>()
                val daysArr = obj.optJSONArray("daysOfWeek")
                if (daysArr != null) {
                    for (j in 0 until daysArr.length()) {
                        val d = daysArr.optInt(j, -1)
                        if (d in 0..6) daysSet.add(d)
                    }
                }
                val oneShotRaw = if (obj.isNull("oneShotDateIso")) "" else obj.optString("oneShotDateIso", "").trim()
                val oneShotClean = oneShotRaw.takeIf { it.isNotEmpty() && !it.equals("null", ignoreCase = true) }
                result.add(
                    CustomReminder(
                        id = obj.optInt("id", i + 1),
                        title = if (obj.isNull("title")) "تنبيه" else obj.optString("title", "تنبيه"),
                        hour = obj.optInt("hour", 0).coerceIn(0, 23),
                        minute = obj.optInt("minute", 0).coerceIn(0, 59),
                        repeatDaily = obj.optBoolean("repeatDaily", true),
                        isEnabled = obj.optBoolean("isEnabled", false),
                        payload = if (obj.isNull("payload")) "" else obj.optString("payload", ""),
                        daysOfWeek = daysSet,
                        oneShotDateIso = oneShotClean,
                        silent = obj.optBoolean("silent", false)
                    )
                )
            }
            result
        }.getOrDefault(emptyList())
    }

    fun loadPrayerPreOffsets(): Map<PrayerType, Int> =
        PrayerType.entries.associateWith { type ->
            prefs.getInt("pre_offset_${type.key}", 0).coerceIn(0, 60)
        }

    fun loadPrayerDays(): Map<PrayerType, Set<Int>> =
        PrayerType.entries.associateWith { type ->
            val raw = prefs.getString("days_${type.key}", "").orEmpty()
            if (raw.isBlank()) {
                emptySet()
            } else {
                raw.split(',').mapNotNull { it.trim().toIntOrNull() }.filter { it in 0..6 }.toSet()
            }
        }

    fun getLastKnownEnabled(): Boolean = prefs.getBoolean("enabled", true)

    fun getSelectedAdhanKey(): String =
        prefs.getString("adhan_key", "adhan_1") ?: "adhan_1"

    fun loadSnapshot(): io.github.ahmedfrdk.awrad.domain.prayer.AlarmSettingsSnapshot? {
        val hasLoc = prefs.getBoolean("has_loc", false)
        if (!hasLoc) return null
        val lat = prefs.getString("lat", null)?.toDoubleOrNull() ?: return null
        val lng = prefs.getString("lng", null)?.toDoubleOrNull() ?: return null
        val location = PrayerLocation(
            latitude = lat,
            longitude = lng,
            displayName = prefs.getString("display", "").orEmpty(),
            countryName = prefs.getString("country", "").orEmpty(),
            isoCode = prefs.getString("iso", "").orEmpty()
        )
        val modes = PrayerType.entries.associateWith { type ->
            val fallback = if (type.isObligatory) PrayerAlertMode.FULL_ADHAN else PrayerAlertMode.OFF
            PrayerAlertMode.fromStorage(prefs.getString("mode_${type.key}", null), fallback)
        }
        val offsets = PrayerMinuteOffsets(
            fajr = prefs.getInt("offset_${PrayerType.FAJR.key}", 0),
            sunrise = prefs.getInt("offset_${PrayerType.SUNRISE.key}", 0),
            dhuhr = prefs.getInt("offset_${PrayerType.DHUHR.key}", 0),
            asr = prefs.getInt("offset_${PrayerType.ASR.key}", 0),
            maghrib = prefs.getInt("offset_${PrayerType.MAGHRIB.key}", 0),
            isha = prefs.getInt("offset_${PrayerType.ISHA.key}", 0)
        )
        return io.github.ahmedfrdk.awrad.domain.prayer.AlarmSettingsSnapshot(
            notificationsEnabled = prefs.getBoolean("enabled", true),
            location = location,
            method = PrayerCalculationMethod.fromStorage(prefs.getString("method", null)),
            madhab = AsrMadhab.fromStorage(prefs.getString("madhab", null)),
            highLatRule = HighLatRule.fromStorage(prefs.getString("high_lat", null)),
            offsets = offsets,
            prayerModes = modes,
            customReminders = if (isWebManaged()) loadWebReminders() else emptyList(),
            hijriOffsetDays = prefs.getInt("hijri_offset", 0).coerceIn(-3, 3),
            selectedAdhanKey = getSelectedAdhanKey(),
            prayerOffsetsBefore = loadPrayerPreOffsets(),
            prayerDays = loadPrayerDays()
        )
    }

    fun getSavedRequestCodes(): Set<Int> {
        val raw = prefs.getString("active_request_codes", "").orEmpty()
        if (raw.isBlank()) return emptySet()
        return raw.split(',').mapNotNull { it.toIntOrNull() }.toSet()
    }

    fun saveActiveRequestCodes(codes: Collection<Int>) {
        prefs.edit()
            .putString("active_request_codes", codes.joinToString(","))
            .commit()
    }

    data class SyncDiagnostics(
        val scheduledCount: Int,
        val nextTriggerMillis: Long,
        val nextTitle: String,
        val lastSyncAtMillis: Long,
        val lastError: String,
        val exactAlarmsAtSync: Boolean
    )

    fun saveSyncDiagnostics(
        scheduledCount: Int,
        nextTriggerMillis: Long,
        nextTitle: String,
        lastSyncAtMillis: Long,
        lastError: String,
        exactAlarmsAtSync: Boolean
    ) {
        prefs.edit()
            .putInt("diag_scheduled_count", scheduledCount.coerceAtLeast(0))
            .putLong("diag_next_trigger_ms", nextTriggerMillis.coerceAtLeast(0L))
            .putString("diag_next_title", nextTitle)
            .putLong("diag_last_sync_ms", lastSyncAtMillis.coerceAtLeast(0L))
            .putString("diag_last_error", lastError)
            .putBoolean("diag_exact_at_sync", exactAlarmsAtSync)
            .commit()
    }

    fun loadSyncDiagnostics(): SyncDiagnostics = SyncDiagnostics(
        scheduledCount = prefs.getInt("diag_scheduled_count", 0),
        nextTriggerMillis = prefs.getLong("diag_next_trigger_ms", 0L),
        nextTitle = prefs.getString("diag_next_title", "").orEmpty(),
        lastSyncAtMillis = prefs.getLong("diag_last_sync_ms", 0L),
        lastError = prefs.getString("diag_last_error", "").orEmpty(),
        exactAlarmsAtSync = prefs.getBoolean("diag_exact_at_sync", false)
    )
}
