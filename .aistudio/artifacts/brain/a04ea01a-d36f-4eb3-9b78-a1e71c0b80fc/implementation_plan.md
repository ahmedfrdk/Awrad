# Awrad (أوراد) — Native Android Audit, Architecture & Phased Plan

Complete engineering audit, product redesign, and phased build plan to rebuild **Awrad (أوراد)** as a fast, offline-first, battery-friendly native Android app in **Kotlin, Jetpack Compose, and Material 3**.

---

## User Review & Critical Decisions

> [!WARNING]
> **Build Environment Blocker (Important):** This AI Studio workspace currently runs a **Node.js / React + Vite web app** (the original Flutter/Dart/Android sources were already removed during the prior web rewrite; only reusable assets remain in `public/`). **Java/JDK, Gradle, Kotlin compiler, and the Android SDK are not installed here.** I can write the full native Kotlin/Compose Android project and unit tests, and keep the repo clean for Android Studio or GitHub Actions CI, **but I cannot execute `./gradlew assembleDebug` or run Android instrumented tests inside this container.** I will explicitly flag every file and test that must be built and verified in Android Studio and on a real device.

> [!IMPORTANT]
> **Decisions needed before Phase 0 begins:**
> 1. **Package Name** (currently `com.example.islamic_app`):
>    - **Recommended:** `io.github.ahmedfrdk.awrad` — globally unique, free, and requires no domain purchase (matches your GitHub repo `ahmedfrdk/Awrad`).
>    - *Alternatives:* `com.awrad.app` (only if you own `awrad.app`) or `app.awrad.prayer`.
> 2. **Target Workspace Layout:**
>    - **Recommended:** Create a clean native Android Gradle project in `android-app/` (leaving the working web preview untouched until you confirm Android Studio builds it cleanly), **or** replace the root workspace directly with the Android Gradle project.
> 3. **Exact Alarm & Play Store Positioning:**
>    - Choose whether Awrad declares `USE_EXACT_ALARM` (requires proving core alarm-clock behavior to Google Play) or uses `SCHEDULE_EXACT_ALARM` with a clear in-app permission guide (safer for broad Islamic apps on Google Play). *Recommended default:* `SCHEDULE_EXACT_ALARM` + `setAlarmClock()` with graceful fallback notifications and clear permission onboarding.
> 4. **Adhan Audio Bundling:**
>    - Bundle **1 compact Adhan** (`adhan_5` or compressed Ogg/Opus ~400–800 KB) inside the APK and make the remaining 4 Adhans downloadable on demand — cuts APK size by ~17 MB.

---

## 1. Project Audit — Problems Found

### A. Critical Reliability & Alarm Bugs
- **Single-shot Adhan scheduling:** Alarms were scheduled one prayer at a time and only refreshed when the user opened the Notifications screen. Missing a refresh stops future Adhans permanently.
- **No resilience across OS lifecycle events:** Missing reliable rescheduling across reboot (`BOOT_COMPLETED` / `LOCKED_BOOT_COMPLETED` Direct Boot), app updates (`MY_PACKAGE_REPLACED`), manual time changes (`TIME_SET`), timezone/DST shifts (`TIMEZONE_CHANGED`), and exact-alarm permission changes (`SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED`).
- **Master switch destructively mutates user data:** Turning off the global notifications toggle overwrote `isActive = false` on every individual alert instead of merely gating delivery — turning it back on forced users to re-enable every prayer manually.
- **Missing Android 14/15/16 permission checks:** No runtime check or settings deep-link for `NotificationManager.canUseFullScreenIntent()` (auto-revoked on many Android 14+ installs) or `AlarmManager.canScheduleExactAlarms()`.
- **No OEM battery-saver guidance:** No detection or tailored instructions for Xiaomi (HyperOS/MIUI), Realme (Realme UI), Oppo (ColorOS), Samsung (One UI), or Huawei/Vivo background killing.

### B. Architecture, Code Quality & Testing
- **Oversized monolithic screens:** Current web port mirrors the Flutter monoliths (`NotificationsScreen`: 1,186 lines; `QuranReadingScreen`: 822 lines; `QuranScreen`: 508 lines; `SettingsScreen`: 407 lines). Mixing UI, networking, storage, and alarm logic makes maintenance and testing fragile.
- **Zero automated tests:** No unit tests for prayer calculations, high-latitude rules, DST/timezone shifts, Hijri offsets, or alarm scheduling queues.
- **No offline-first database:** Currently uses localStorage + raw IndexedDB JSON blobs instead of a normalized, indexed database. Hadith global search parses entire multi-MB JSON strings into memory on every keystroke.

### C. Size, Performance & UX Issues
- **17.7 MB of bundled Adhan audio:** 4 of the 5 MP3s (`adhan_1`–`adhan_4`) are 4.0–4.6 MB each; `adhan_5` is 0.8 MB.
- **Quran requires network on first read & search:** Reading fetches page by page from `api.alquran.cloud`, and verse search is online-only.
- **Inconsistent theming & accessibility:** Only the Quran reader supports dark/cream themes; the rest of the app is locked to light mode (`#F5F5F5`). Custom ayah markers and controls lack screen-reader semantics, and non-Quran typography does not respect system font scaling.
- **No prayer calculation overrides:** Calculation method and Asr Madhab (Shafi'i vs. Hanafi) are silently guessed from country ISO code with no user override or per-prayer minute offsets.
- **Residual branding bug:** Contact email subject still reads `"رسالة تواصل من تطبيق المسلم"` (old app name) and hardcodes `xrsahm464@gmail.com`.

### D. Content Provenance, Integrity & Licensing
- **Heuristic Basmala stripping:** Splitting the first 4 words when `بسم` appears risks corrupting Quranic text rendering if formatting varies. Quran text should be stored verbatim from a verified source with structured metadata flags — never mutated by string hacks.
- **Unattributed Tafsir file (`tafseer.json`, 2.75 MB):** Appears to be *Tafsir al-Muyassar* (`التفسير الميسر`), but the Content Sources screen does not credit it or confirm its exact edition/license.
- **Hadith source & licensing gaps:** `bukhari.json` was missing from the original repo. Fetching from `AhmedBaset/hadith-json` pulls scraped `sunnah.com` data without per-hadith authenticity grading (`Sahih`/`Hasan`/`Da'if`) and without explicit license clearance on any bundled translations. We should stick to verified Arabic texts with clear attribution and document grading limitations.
- **Fragmented Azkar schemas:** The 10 bundled JSON files use **3 incompatible schemas** (`content[]`, `items[]` with `repeat`/`note`, `items[]` with `content`, and single objects), and the Sources dialog says only `"مصادر إسلامية متنوعة وموثوقة"` instead of explicitly citing **حصن المسلم (Hisn al-Muslim — Sa'id ibn Ali ibn Wahf al-Qahtani)** and verifying each item.
- **Reverse geocoding dependency:** Location setup depends on OpenStreetMap Nominatim over the network without first offering instant offline nearest-city matching from the bundled city database.

---

## 2. Proposed Design & Visual Identity

### Aesthetic Direction
A calm, quiet, editorial Islamic identity — spacious, unhurried, and reverent, with zero ad clutter and restrained ornamentation.

### Color Palette (Material 3 Light & Dark)
| Role | Light Theme | Dark Theme |
|---|---|---|
| Primary (Emerald) | `#0B4F43` | `#74C9B6` |
| On Primary | `#FFFFFF` | `#00382F` |
| Primary Container | `#CDE8E1` | `#0F5246` |
| Secondary / Accent (Warm Gold) | `#B88F3A` | `#E3C16D` |
| Background | `#FAF6EE` (Warm Parchment) | `#101614` (Deep Pine Night) |
| Surface / Card | `#FFFFFF` | `#18201E` |
| Error | `#B3261E` | `#F2B8B5` |
| Quran Paper Modes | Parchment `#FAF6EE`, Crisp `#FFFFFF`, Sepia `#F3E7CE`, Night `#141817` |

### Typography (Full RTL & Accessibility)
- **UI & Navigation:** `Tajawal` (with proper `sp` units respecting Android system font scale).
- **Quran Mushaf:** `Uthmanic Hafs v22` (bundled verbatim, generous line height so diacritics never clip).
- **Hadith, Tafsir & Azkar:** `Amiri` (calm classical readability, adjustable reading size).
- **Accessibility:** Minimum 48×48 dp touch targets, WCAG AA+ contrast in light and dark themes, TalkBack `contentDescription` for ayah markers, prayer bells, and tasbeeh controls, plus optional reduced-motion support.

### Navigation & Information Architecture
Replace the 5-card-only home menu with a **5-tab Material 3 Bottom Navigation Bar** so daily priorities are one tap away:
1. **الرئيسية (Home):** Next prayer countdown ring, Hijri/Gregorian date, "Continue Daily Wird" card, quick Morning/Evening Azkar shortcut (time-aware), and daily verified ayah/dhikr highlight.
2. **الصلاة (Prayer):** Full daily timetable, method/madhab indicator, Qibla compass shortcut, per-prayer alert mode (Full Adhan / Short Takbeer / Silent Notification / Off), custom reminders, and Alarm Health status badge.
3. **القرآن (Quran):** Surahs | Juz/Pages | Bookmarks & Highlights | Offline Audio, instant local search, clean reader with tap-to-toggle chrome, tafsir bottom sheet, ayah playback, and page-turn gestures.
4. **الأذكار (Azkar):** Categorized *Hisn al-Muslim* cards, completion progress rings, tap-anywhere counter with subtle haptics, custom user categories, and integrated Tasbeeh.
5. **المكتبة (Hadith):** Downloadable verified collections, offline indexed search, bookmarks/favorites, copy/share with proper source citation.
- **Settings** opens from the top app bar icon across root tabs (Theme: System/Light/Dark, Font Size, Content Sources & Licenses, Prayer Calculation, Alarm Reliability Guide, About).

---

## 3. Clean Architecture & Tech Stack

```
┌──────────────────────────────────────────────────────────────────────┐
│                         UI Layer (Compose + M3)                      │
│  feature:home  feature:prayer  feature:quran  feature:azkar          │
│  feature:hadith  feature:audio  feature:settings                     │
│  (Screens ≤ 250–300 lines, reusable components, ViewModels w/ State) │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ StateFlow / Events
┌───────────────────────────────▼──────────────────────────────────────┐
│                       Domain Layer (Pure Kotlin)                     │
│  PrayerScheduleCalculator  AdhanPlanBuilder  QuranSearchUseCase      │
│  AzkarProgressTracker  WirdTracker  AlarmHealthEvaluator             │
│  (Zero Android framework deps → fast JUnit unit tests)               │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ Repository Interfaces
┌───────────────────────────────▼──────────────────────────────────────┐
│                        Data & Platform Layer                         │
│  Room (SQLite + FTS)     DataStore (Prefs)     OkHttp / Ktor Client  │
│  Asset Verification      Media3 ExoPlayer      Adhan2 Library        │
│                                                                      │
│  Alarm & Reliability Engine:                                         │
│  AlarmManager.setAlarmClock()  ──►  AdhanAlarmReceiver               │
│  WorkManager (12h rolling refresh)  ──►  AdhanPlaybackService (FGS)  │
│  Boot/Time/TZ/Update Receivers  ──►  FullScreenAlarmActivity         │
└──────────────────────────────────────────────────────────────────────┘
```

### Verified Library Stack (Kotlin 2.2.x / AGP 9.x / Compile SDK 36–37, Min SDK 26)
- **UI:** Jetpack Compose BOM (`2026.11.01`), Material 3 (`1.5.0`), Navigation Compose (type-safe routes).
- **DI:** Hilt (`2.61.x` + `androidx.hilt` `1.4.0`) with KSP.
- **Persistence:** Room (`3.0.x` KSP-only `androidx.room3` — *or `2.8.x` if any transitive lib requires legacy `androidx.room`*; confirm at Android Studio sync) + DataStore (`1.3.0`).
- **Background:** WorkManager (`2.12.x`) strictly for periodic schedule replenishment and downloads — **never** for firing exact Adhan times.
- **Prayer Calculation:** Batoul Apps `com.batoulapps.adhan:adhan2:0.0.7` (astronomical algorithms from Jean Meeus; supports MWL, Egyptian, Umm al-Qura, Karachi, ISNA, Kuwait, Qatar, Dubai, Diyanet, Tehran, Moonsighting, Singapore + Hanafi/Shafi'i + high-latitude rules + manual minute adjustments).
- **Audio:** Media3 ExoPlayer (`1.11.x`) for gapless Quran streaming, offline downloads, lock-screen media controls, and reliable background playback.
- **Testing:** JUnit 4/5, `kotlinx-coroutines-test`, Turbine, Room in-memory DB tests, Compose UI tests.

### Bulletproof Adhan Scheduling Architecture (Fixes Known Problem #1)
- **14-day Rolling Alarm Window:** Schedule exact alarms for the next **14 days** (up to 6 daily events × 14 = 84 `PendingIntent`s, well below Android's 500-alarm cap) using `AlarmManager.setAlarmClock()` for Adhan alarms (bypasses Doze and shows the alarm badge in the status bar).
- **Self-Healing Multi-Trigger Refresh:** Replenish the 14-day window automatically whenever:
  1. Any Adhan fires (immediately schedules day +14).
  2. Device boots or unlocks (`LOCKED_BOOT_COMPLETED` + `BOOT_COMPLETED` with Direct Boot device-protected storage for next alarm metadata).
  3. Clock time, timezone, or DST changes (`ACTION_TIME_CHANGED`, `ACTION_TIMEZONE_CHANGED`).
  4. App updates (`ACTION_MY_PACKAGE_REPLACED`) or exact-alarm permission is granted (`ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED`).
  5. Periodic **12-hour WorkManager** safety-net job (no network needed — pure local math!).
- **Foreground Playback Safety:** `AdhanAlarmReceiver` acquires a brief `WakeLock`, starts `AdhanPlaybackService` (`foregroundServiceType="mediaPlayback"` with `AudioAttributes.USAGE_ALARM`), respects call-in-progress / user DND preference, stops cleanly on volume-down / stop button / notification action, and auto-times-out after the audio finishes.
- **Alarm Health Check & OEM Assistant:** A dedicated screen inspects notification permission, exact-alarm permission, full-screen intent permission, battery optimization exemption, and device manufacturer — displaying concise Arabic step-by-step guides for **Xiaomi/HyperOS**, **Realme/ColorOS**, **Samsung One UI**, **Huawei**, and **Vivo**, plus a **"اختبار الأذان بعد 30 ثانية" (Test Adhan in 30s)** button.

---

## 4. Trusted Data Sources & Licensing Strategy
- **Quran Text (Verbatim, Offline-First):** Bundle verified Unicode Uthmani + simple search text from **Tanzil Project** (`tanzil.net`, `CC BY 3.0` — strictly unmodified, with attribution & link) or **KFGQPC** digital edition. Zero runtime string mutation on ayahs; store Basmala display rule as a structured boolean column.
- **Tafsir:** Keep and properly credit *Tafsir al-Muyassar* (`التفسير الميسر`, King Fahd Complex / Saudi Ministry of Islamic Affairs) — audit the current `tafseer.json` hash/source before bundling into Room FTS, and replace with a clean verified copy if provenance is uncertain.
- **Azkar:** Normalize all 10 files into one clean schema referencing **حصن المسلم (Hisn al-Muslim — سعيد بن علي بن وهف القحطاني)** with explicit source reference (`book`, `chapter`, `reference`, `repeat`, `fadl`). Preserve text verbatim.
- **Hadith:** Downloadable on demand per collection to keep APK small, stored in Room with FTS4/5 search. Show clear attribution to each classical book and `sunnah.com`/data repository, and note transparently where scholarly grading metadata is absent rather than inventing grades.
- **City Database:** Keep bundled offline world cities table in Room for instant zero-network setup; use Android `Geocoder` / GPS optionally when online.

---

## 5. High-Value New Feature Ideas (Optional — Pick What You Want)
1. **Per-Prayer Alert Modes:** Choose *Full Adhan*, *Short Takbeer*, *Soft Chime*, *Silent Notification*, or *Off* independently for each prayer (e.g., quiet Dhuhr at work, full Adhan for Fajr).
2. **Pre-Prayer & Iqamah Reminders:** Optional soft reminder 10/15/20 minutes before Adhan, and optional Fajr wake-up alarm.
3. **Offline Qibla Compass:** Uses magnetometer + accelerometer sensors with calibration hint and great-circle bearing math (zero network needed).
4. **Home Screen Widgets (Glance):** Clean 4×1 and 2×2 Material 3 widgets showing next prayer countdown and daily Hijri date.
5. **Quick-Access Alarm Diagnostics:** "Test Adhan in 30 seconds" + OEM autostart checklist inside Prayer settings.
6. **Enhanced Daily Wird Planner:** Optional daily goal (pages, hizb, or juz) with gentle streak/progress view and local backup export/import (no account required).
7. **Quran Reader Polish:** Page bookmark ribbons, last-read indicator, ayah-level repeat for memorization (Hifz), and pinch/slider font sizing with instant preview.
8. **Smart Azkar Time Awareness:** Subtle morning/evening highlight on the Home tab after Fajr and after Asr, plus Friday reminder for Surah Al-Kahf.

---

## 6. Phased Build Plan

| Phase | Scope | Key Deliverables & Verification |
|---|---|---|
| **Phase 0: Foundation** | Gradle Kotlin DSL setup, package name, Hilt, Room, DataStore, M3 Light/Dark/RTL theme, bundled fonts, Navigation shell | Clean multi-package/module structure, `ContentSources` catalog, compiles cleanly in Android Studio |
| **Phase 1: Prayer Times & Adhan *(First)*** | `adhan2` calculator with method/madhab/offset overrides, offline city picker + GPS, **14-day rolling `AlarmManager` engine**, Boot/Time/TZ/Update receivers, `WorkManager` refresh, `AdhanPlaybackService`, `FullScreenAlarmActivity`, permission + OEM health assistant, 30s test alarm | **Comprehensive JUnit suite** covering calculation accuracy (Cairo, Makkah, London, Karachi, Toronto), high latitudes, Hanafi vs. Shafi'i, DST/TZ rollover, Hijri offsets, and 14-day alarm plan generation |
| **Phase 2: Home, Settings & Diagnostics** | New 5-tab Home dashboard (next prayer, Hijri date, Wird card, smart Azkar), full Settings (theme, font scale, master switch that preserves per-prayer toggles, sources, fixed branding/contact) | Manual device checks for RTL, light/dark, dynamic font scaling |
| **Phase 3: Offline Quran & Tafsir** | Verified verbatim Quran + *Tafsir al-Muyassar* in Room + FTS search, decomposed reader (Surah/Page/Juz, highlights, notes, bookmarks, tafsir sheet), daily Wird tracker | Reader scroll/page performance, highlight persistence, search speed, zero text mutation check |
| **Phase 4: Quran Audio (Media3)** | ExoPlayer streaming + offline downloads, lock-screen/notification controls, sleep timer, ayah repeat | Background playback under screen off, download cancel/resume, offline playback test |
| **Phase 5: Azkar & Tasbeeh** | Unified *Hisn al-Muslim* Room schema, custom azkar CRUD, counter + haptics, completion states, Tasbeeh screen | Data migration check, haptic toggle, state persistence across rotation/process death |
| **Phase 6: Hadith Library** | Downloadable books parsed off-main-thread into Room + FTS, chapters, favorites, copy/share with citation | Memory/ANR check on large collections (Bukhari/Muslim/Ahmed), instant FTS search |
| **Phase 7: Optional Polish & QA** | Qibla compass, Glance widgets, APK shrinking (R8/ProGuard, single bundled Adhan + downloadable voices), TalkBack audit, release checklist | APK size target (< 20 MB), real-device soak test on Xiaomi/Realme/Samsung |

### What I Will Replace vs. Keep (One-Line Rationale)
- Replace **Flutter/Web stack** → **Kotlin + Jetpack Compose + M3** for first-class alarms, background stability, battery efficiency, and native RTL accessibility.
- Replace **single-shot alarms** → **14-day rolling `setAlarmClock()` + multi-trigger receivers + `WorkManager` safety net** so Adhan works for weeks without opening the app.
- Replace **raw JSON/IndexedDB storage** → **Room (with FTS) + DataStore** for fast offline queries, safe migrations, and low memory usage.
- Replace **5 bundled MP3s (17.7 MB)** → **1 compact bundled Adhan + on-demand downloads** to keep APK small.
- Replace **online-first Quran fetching** → **verified bundled verbatim text** for instant offline reading and guaranteed textual integrity.
- Replace **destructive master notification toggle** → **non-destructive gate** so users keep all saved per-prayer preferences when pausing alerts.
- Replace **untyped 3-schema Azkar JSONs** → **single normalized Room schema** for simpler code, search, and reliable verification.
- Keep **Batoul Apps Adhan algorithm**, **core calm emerald & gold spirit**, **all existing user features**, **Hijri adjustment**, **world city lookup**, **word highlighting/notes**, and **ad-free charity ethos**.

---

## 7. Real-Device Test Plan (After Phase 1)
Since this container has no Android SDK, after each phase you will build in Android Studio and verify on a real phone (especially Realme/Xiaomi/Samsung):
1. Trigger the **30-second test Adhan** with screen off and Doze simulated (`adb shell dumpsys deviceidle force-idle`).
2. Reboot the phone without opening Awrad — confirm next prayer alarm still fires.
3. Change system time zone / manual clock — confirm alarms reschedule immediately.
4. Revoke `Exact Alarm` or `Full-Screen Intent` permission — confirm Awrad shows a clear Arabic recovery card instead of crashing.
5. Toggle master notifications off and back on — confirm individual prayer toggles stay intact.
6. Force-check APK size and cold startup time after Phase 7.
