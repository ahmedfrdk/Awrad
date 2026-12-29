import { c as createLucideIcon, r as reactExports, x as storageService, aC as hasAndroidNativeCompass, aD as androidHasCompassSensor, aE as startAndroidCompass, aF as stopAndroidCompass, t as toArabicDigits, aG as worldCities, j as jsxRuntimeExports, a4 as MapPin, am as Compass, aH as RotateCw, R as RotateCcw, aI as parseCompassEventDetail, an as parseLocationResultDetail, ax as openAndroidLocationSettings, aw as openAndroidAppSettings, au as hasAndroidNativeLocation, av as requestAndroidCurrentLocation, ae as isAndroidNative } from "./index-BJl7sYVU.js";
import { A as AppBar } from "./AppBar-CXOwm9z9.js";
import { g as calculateQiblaBearing, h as calculateDistanceToKaabaKm, i as cardinalDirectionArabic, l as lowPassSmoothAngle, u as unwrapAngle, f as findNearestCity, j as getQiblaTurnGuidance, k as formatLocationDisplayParts, n as LocateFixed, o as formatDistanceKm, L as LocationSheet, C as CitySearchSheet, p as normalizeDegrees, q as adjustHeadingForScreenOrientation, d as buildLocationErrorFeedback, m as mapBrowserGeolocationError } from "./qibla-CtLfF1ef.js";
import { T as TriangleAlert } from "./triangle-alert-EOGgMI1Y.js";
import { C as CircleCheck } from "./circle-check-lg--masV.js";
import { W as WifiOff } from "./wifi-off-BQYDr18X.js";
import "./arrow-right-v0B63ARF.js";
import "./Modal-XqpILMf4.js";
import "./search-F4-NCEpU.js";
import "./minus-BFbBi88c.js";
import "./trash-2-8vqJQiT8.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["polygon", { points: "3 11 22 2 13 21 11 13 3 11", key: "1ltx0t" }]
];
const Navigation = createLucideIcon("navigation", __iconNode);
const DEFAULT_MAKKAH = {
  city: "مكة المكرمة",
  country: "السعودية",
  isoCode: "SA",
  lat: 21.4225,
  long: 39.8262
};
function getScreenOrientationAngle() {
  var _a, _b;
  if (typeof window === "undefined") return 0;
  const so = (_b = (_a = window.screen) == null ? void 0 : _a.orientation) == null ? void 0 : _b.angle;
  if (typeof so === "number" && Number.isFinite(so)) return so;
  const legacy = window.orientation;
  return typeof legacy === "number" && Number.isFinite(legacy) ? legacy : 0;
}
function getIosPermissionRequester() {
  if (typeof window === "undefined" || typeof DeviceOrientationEvent === "undefined") {
    return null;
  }
  const fn = DeviceOrientationEvent.requestPermission;
  return typeof fn === "function" ? fn.bind(DeviceOrientationEvent) : null;
}
const QiblaScreen = ({ onBack }) => {
  const [savedLocation, setSavedLocation] = reactExports.useState(
    () => storageService.getLocation()
  );
  const location = savedLocation ?? DEFAULT_MAKKAH;
  const hasSavedLocation = savedLocation !== null;
  const [sensorMode, setSensorMode] = reactExports.useState("detecting");
  const [heading, setHeading] = reactExports.useState(null);
  const [unwrappedHeading, setUnwrappedHeading] = reactExports.useState(0);
  const [isTrueNorth, setIsTrueNorth] = reactExports.useState(false);
  const [needsCalibration, setNeedsCalibration] = reactExports.useState(false);
  const [manualOffset, setManualOffset] = reactExports.useState(0);
  const [showLocationSheet, setShowLocationSheet] = reactExports.useState(false);
  const [showCitySearch, setShowCitySearch] = reactExports.useState(false);
  const [cityQuery, setCityQuery] = reactExports.useState("");
  const [isDetectingLocation, setIsDetectingLocation] = reactExports.useState(false);
  const [locationFeedback, setLocationFeedback] = reactExports.useState(null);
  const smoothedRef = reactExports.useRef(null);
  const unwrappedRef = reactExports.useRef(null);
  const wasAlignedRef = reactExports.useRef(false);
  const iosListenerRef = reactExports.useRef(null);
  const hadAbsoluteRef = reactExports.useRef(false);
  const relativeFallbackTimerRef = reactExports.useRef(null);
  const qiblaBearing = reactExports.useMemo(
    () => calculateQiblaBearing(location.lat, location.long),
    [location.lat, location.long]
  );
  const distanceKm = reactExports.useMemo(
    () => calculateDistanceToKaabaKm(location.lat, location.long),
    [location.lat, location.long]
  );
  const cardinal = reactExports.useMemo(() => cardinalDirectionArabic(qiblaBearing), [qiblaBearing]);
  const isAtKaaba = distanceKm < 0.05;
  const pushHeading = reactExports.useCallback(
    (rawHeading, trueNorthFlag, smoothAlpha = 0.22) => {
      const normalized = normalizeDegrees(rawHeading);
      const smoothed = smoothedRef.current === null ? normalized : lowPassSmoothAngle(smoothedRef.current, normalized, smoothAlpha);
      smoothedRef.current = smoothed;
      const nextUnwrapped = unwrapAngle(unwrappedRef.current, smoothed);
      unwrappedRef.current = nextUnwrapped;
      setHeading(smoothed);
      setUnwrappedHeading(nextUnwrapped);
      setIsTrueNorth(trueNorthFlag);
    },
    []
  );
  reactExports.useEffect(() => {
    const syncSaved = () => {
      const latest = storageService.getLocation();
      if (latest) setSavedLocation(latest);
    };
    window.addEventListener("storage", syncSaved);
    window.addEventListener("focus", syncSaved);
    return () => {
      window.removeEventListener("storage", syncSaved);
      window.removeEventListener("focus", syncSaved);
    };
  }, []);
  reactExports.useEffect(() => {
    const cleanupIosListener = () => {
      if (iosListenerRef.current) {
        window.removeEventListener("deviceorientation", iosListenerRef.current, true);
        iosListenerRef.current = null;
      }
    };
    if (hasAndroidNativeCompass()) {
      const available = androidHasCompassSensor();
      if (available === false) {
        setSensorMode("unsupported");
        return void 0;
      }
      const handleNativeCompass = (ev) => {
        const reading = parseCompassEventDetail(ev.detail);
        if (!reading) return;
        if (!reading.hasSensor) {
          setSensorMode("unsupported");
          setHeading(null);
          return;
        }
        setSensorMode("native_active");
        setNeedsCalibration(reading.needsCalibration);
        pushHeading(reading.azimuthDeg, reading.isTrueNorth, 0.55);
      };
      window.addEventListener("awrad:compass-reading", handleNativeCompass);
      startAndroidCompass(location.lat, location.long);
      return () => {
        window.removeEventListener("awrad:compass-reading", handleNativeCompass);
        stopAndroidCompass();
      };
    }
    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      setSensorMode("unsupported");
      return void 0;
    }
    const hasAbsEvent = "ondeviceorientationabsolute" in window;
    if (!hasAbsEvent && getIosPermissionRequester()) {
      setSensorMode("ios_needs_permission");
      return cleanupIosListener;
    }
    hadAbsoluteRef.current = false;
    let receivedAnyEvent = false;
    const handleAbsolute = (e) => {
      const oe = e;
      if (typeof oe.alpha !== "number" || !Number.isFinite(oe.alpha)) return;
      receivedAnyEvent = true;
      hadAbsoluteRef.current = true;
      if (relativeFallbackTimerRef.current !== null) {
        window.clearTimeout(relativeFallbackTimerRef.current);
        relativeFallbackTimerRef.current = null;
      }
      const raw = adjustHeadingForScreenOrientation(360 - oe.alpha, getScreenOrientationAngle());
      setSensorMode("web_absolute");
      setNeedsCalibration(false);
      pushHeading(raw, true, 0.22);
    };
    const handleStandard = (e) => {
      if (hadAbsoluteRef.current) return;
      const wk = e.webkitCompassHeading;
      if (typeof wk === "number" && Number.isFinite(wk)) {
        receivedAnyEvent = true;
        hadAbsoluteRef.current = true;
        setSensorMode("web_absolute");
        pushHeading(wk, true, 0.22);
        return;
      }
      if (e.absolute === true && typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
        receivedAnyEvent = true;
        hadAbsoluteRef.current = true;
        const raw = adjustHeadingForScreenOrientation(360 - e.alpha, getScreenOrientationAngle());
        setSensorMode("web_absolute");
        pushHeading(raw, true, 0.22);
        return;
      }
      if (typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
        receivedAnyEvent = true;
        setSensorMode("relative_only");
      }
    };
    if (hasAbsEvent) {
      window.addEventListener("deviceorientationabsolute", handleAbsolute, true);
    }
    window.addEventListener("deviceorientation", handleStandard, true);
    relativeFallbackTimerRef.current = window.setTimeout(() => {
      if (!receivedAnyEvent && !hadAbsoluteRef.current) {
        setSensorMode("unsupported");
      }
    }, 1800);
    return () => {
      if (hasAbsEvent) {
        window.removeEventListener("deviceorientationabsolute", handleAbsolute, true);
      }
      window.removeEventListener("deviceorientation", handleStandard, true);
      if (relativeFallbackTimerRef.current !== null) {
        window.clearTimeout(relativeFallbackTimerRef.current);
        relativeFallbackTimerRef.current = null;
      }
      cleanupIosListener();
    };
  }, [location.lat, location.long, pushHeading]);
  const requestIosCompassPermission = async () => {
    const requester = getIosPermissionRequester();
    if (!requester) {
      setSensorMode("unsupported");
      return;
    }
    try {
      const res = await requester();
      if (res !== "granted") {
        setSensorMode("denied");
        return;
      }
      if (iosListenerRef.current) {
        window.removeEventListener("deviceorientation", iosListenerRef.current, true);
      }
      const listener = (e) => {
        const wk = e.webkitCompassHeading;
        const accuracy = e.webkitCompassAccuracy;
        if (typeof wk === "number" && Number.isFinite(wk)) {
          setSensorMode("web_absolute");
          setNeedsCalibration(typeof accuracy === "number" && (accuracy < 0 || accuracy > 25));
          pushHeading(wk, true, 0.24);
        } else if (e.absolute && typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
          const raw = adjustHeadingForScreenOrientation(
            360 - e.alpha,
            getScreenOrientationAngle()
          );
          setSensorMode("web_absolute");
          pushHeading(raw, true, 0.22);
        } else if (typeof e.alpha === "number" && Number.isFinite(e.alpha)) {
          setSensorMode("relative_only");
        }
      };
      iosListenerRef.current = listener;
      window.addEventListener("deviceorientation", listener, true);
    } catch {
      setSensorMode("denied");
    }
  };
  const saveLocationFromCoords = reactExports.useCallback((lat, long) => {
    const nearest = findNearestCity(lat, long, worldCities, 180);
    const nextLoc = nearest ? {
      city: `${nearest.city}، ${nearest.country}`,
      country: nearest.countryEn,
      isoCode: nearest.isoCode,
      lat,
      long
    } : {
      city: `${toArabicDigits(lat.toFixed(2))}°، ${toArabicDigits(long.toFixed(2))}°`,
      country: "إحداثيات GPS",
      isoCode: "",
      lat,
      long
    };
    storageService.saveLocation(nextLoc);
    setSavedLocation(nextLoc);
    setLocationFeedback(null);
    setIsDetectingLocation(false);
    setShowLocationSheet(false);
  }, []);
  reactExports.useEffect(() => {
    const onNativeLoc = (ev) => {
      const result = parseLocationResultDetail(ev.detail);
      if (!result) return;
      if (result.ok && result.lat !== void 0 && result.long !== void 0) {
        saveLocationFromCoords(result.lat, result.long);
      } else {
        setIsDetectingLocation(false);
        setLocationFeedback(
          buildLocationErrorFeedback(result.errorCode ?? "UNAVAILABLE", { isAndroid: true })
        );
      }
    };
    window.addEventListener("awrad:location-result", onNativeLoc);
    return () => window.removeEventListener("awrad:location-result", onNativeLoc);
  }, [saveLocationFromCoords]);
  const handleUseCurrentLocation = () => {
    setLocationFeedback(null);
    setIsDetectingLocation(true);
    if (hasAndroidNativeLocation()) {
      const started = requestAndroidCurrentLocation();
      if (!started) {
        setIsDetectingLocation(false);
        setLocationFeedback(buildLocationErrorFeedback("UNAVAILABLE", { isAndroid: true }));
      }
      return;
    }
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setIsDetectingLocation(false);
      setLocationFeedback(
        buildLocationErrorFeedback("UNSUPPORTED", { isAndroid: isAndroidNative() })
      );
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => saveLocationFromCoords(pos.coords.latitude, pos.coords.longitude),
      (err) => {
        setIsDetectingLocation(false);
        setLocationFeedback(
          buildLocationErrorFeedback(mapBrowserGeolocationError(err.code), {
            isAndroid: isAndroidNative()
          })
        );
      },
      { enableHighAccuracy: true, timeout: 12e3, maximumAge: 6e4 }
    );
  };
  const handleFeedbackAction = (feedback) => {
    if (feedback.action === "open_gps_settings") openAndroidLocationSettings();
    else if (feedback.action === "open_app_settings") openAndroidAppSettings();
    else if (feedback.action === "retry") handleUseCurrentLocation();
    else {
      setShowLocationSheet(false);
      setShowCitySearch(true);
    }
  };
  const filteredCities = reactExports.useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return worldCities.slice(0, 80);
    return worldCities.filter(
      (c) => c.city.toLowerCase().includes(q) || c.country.toLowerCase().includes(q) || c.cityEn.toLowerCase().includes(q) || c.countryEn.toLowerCase().includes(q)
    ).slice(0, 80);
  }, [cityQuery]);
  const handleSelectCity = (city) => {
    const nextLoc = {
      city: `${city.city}، ${city.country}`,
      country: city.countryEn,
      isoCode: city.isoCode,
      lat: city.lat,
      long: city.long
    };
    storageService.saveLocation(nextLoc);
    setSavedLocation(nextLoc);
    setShowCitySearch(false);
    setCityQuery("");
  };
  const isLiveCompass = (sensorMode === "native_active" || sensorMode === "web_absolute") && heading !== null;
  const activeHeading = isLiveCompass ? heading : manualOffset;
  const dialAngle = isLiveCompass ? -unwrappedHeading : -manualOffset;
  const needleAngle = qiblaBearing + dialAngle;
  const guidance = reactExports.useMemo(
    () => getQiblaTurnGuidance(activeHeading, qiblaBearing, 5),
    [activeHeading, qiblaBearing]
  );
  const isAligned = isLiveCompass && !isAtKaaba && guidance.direction === "aligned";
  reactExports.useEffect(() => {
    var _a;
    if (isAligned && !wasAlignedRef.current) {
      try {
        (_a = navigator.vibrate) == null ? void 0 : _a.call(navigator, 18);
      } catch {
      }
    }
    wasAlignedRef.current = isAligned;
  }, [isAligned]);
  const locationParts = reactExports.useMemo(() => formatLocationDisplayParts(location), [location]);
  const currentCityLabel = hasSavedLocation ? locationParts.sheetKey : "";
  const sensorBadge = (() => {
    if (sensorMode === "native_active" || sensorMode === "web_absolute") {
      if (needsCalibration) {
        return {
          text: "دقة منخفضة · حرّك الهاتف ٨",
          tone: "border-[var(--brass)]/40 bg-[var(--brass-soft)] text-[var(--brass)]"
        };
      }
      return {
        text: isTrueNorth ? "حساس مباشر · شمال حقيقي" : "حساس مباشر · شمال مغناطيسي",
        tone: "border-[var(--primary)]/30 bg-[var(--primary-soft)] text-[var(--primary)]"
      };
    }
    if (sensorMode === "ios_needs_permission") {
      return {
        text: "بانتظار إذن البوصلة",
        tone: "border-[var(--brass)]/35 bg-[var(--brass-soft)] text-[var(--brass)]"
      };
    }
    return {
      text: "وضع المعايرة اليدوية",
      tone: "border-[var(--line)] bg-[var(--surface-muted)] text-[var(--ink-muted)]"
    };
  })();
  const manualHint = (() => {
    if (sensorMode === "relative_only") {
      return "المتصفح يوفر زاوية نسبية فقط بدون شمال مغناطيسي حقيقي. استخدم المعايرة اليدوية أو افتح التطبيق على هاتف يدعم البوصلة المطلقة.";
    }
    if (sensorMode === "denied") {
      return "لم يتم منح إذن البوصلة. يمكنك ضبط الشمال يدوياً من الشريط أدناه.";
    }
    return "وجّه أعلى الهاتف نحو الشمال الجغرافي (٠°)؛ يشير السهم الذهبي إلى الكعبة المشرفة.";
  })();
  const renderAlignmentMessage = () => {
    if (isAtKaaba) {
      return "أنت في المسجد الحرام بجوار الكعبة المشرفة";
    }
    if (!isLiveCompass) {
      return `زاوية القبلة ${toArabicDigits(Math.round(qiblaBearing))}° (${cardinal})`;
    }
    if (guidance.direction === "aligned") {
      return "أنت مقابل اتجاه القبلة تماماً";
    }
    const turnDir = guidance.direction === "right" ? "يميناً" : "يساراً";
    return `استدر ${turnDir} بمقدار ${toArabicDigits(guidance.absDeg)}°`;
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen bg-[var(--canvas)] text-[var(--ink)] pb-24 lg:pb-12", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(AppBar, { title: "اتجاه القبلة", onBack }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "max-w-2xl mx-auto px-4 sm:px-6 pt-3 sm:pt-7 space-y-3.5 sm:space-y-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hidden lg:flex items-end justify-between gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-amiri font-bold text-4xl", children: "اتجاه القبلة" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--ink-muted)] mt-1", children: "بوصلة دقيقة للكعبة المشرفة تعمل بالكامل بدون إنترنت" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `px-3 py-1.5 rounded-full border text-xs font-bold ${sensorBadge.tone}`, children: sensorBadge.text })
      ] }),
      !hasSavedLocation && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--brass)]/40 bg-[var(--brass-soft)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-2.5 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-5 h-5 text-[var(--brass)] shrink-0 mt-0.5" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold text-[var(--ink)]", children: "لم يتم تحديد موقعك بعد" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] mt-0.5 leading-relaxed", children: "يُعرض الآن موقع مكة الافتراضي. حدّد مدينتك أو شغّل GPS لحساب زاوية القبلة الصحيحة لك." })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setShowLocationSheet(true),
            className: "h-9 px-4 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(LocateFixed, { className: "w-3.5 h-3.5" }),
              "تحديد الموقع"
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-5 h-5" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-bold text-sm truncate", children: [
              locationParts.primary,
              locationParts.secondary ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-normal text-[var(--ink-muted)]", children: [
                " · ",
                locationParts.secondary
              ] }) : null
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs text-[var(--ink-muted)] tabular-nums mt-0.5", children: [
              toArabicDigits(formatDistanceKm(distanceKm)),
              " عن المسجد الحرام"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setShowLocationSheet(true),
            className: "h-9 px-3.5 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-xs font-bold hover:bg-[var(--surface-muted)] cursor-pointer whitespace-nowrap shrink-0",
            children: "تغيير المدينة"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "section",
        {
          className: `rounded-3xl border bg-[var(--surface)] p-4 sm:p-7 flex flex-col items-center gap-4 sm:gap-5 transition-colors duration-300 ${isAligned ? "border-[var(--primary)]/50 shadow-sm" : "border-[var(--line)]"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "span",
              {
                className: `inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold ${sensorBadge.tone}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-3.5 h-3.5" }),
                  sensorBadge.text
                ]
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: `px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-colors ${isAligned || isAtKaaba ? "bg-[var(--primary-soft)] text-[var(--primary)]" : "bg-[var(--canvas)] text-[var(--ink)]"}`,
                children: [
                  isAligned || isAtKaaba ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-4 h-4 shrink-0" }) : isLiveCompass && guidance.direction === "right" ? /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCw, { className: "w-4 h-4 text-[var(--brass)] shrink-0" }) : isLiveCompass && guidance.direction === "left" ? /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-4 h-4 text-[var(--brass)] shrink-0" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Navigation, { className: "w-4 h-4 -rotate-45 text-[var(--brass)] shrink-0" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "tabular-nums", children: renderAlignmentMessage() })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative w-[256px] h-[256px] sm:w-[304px] sm:h-[304px] flex items-center justify-center select-none", children: [
              isAligned && /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  "aria-hidden": "true",
                  className: "pointer-events-none absolute -inset-2 rounded-full bg-[var(--primary)]/10 animate-pulse"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  "aria-hidden": "true",
                  className: "pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "div",
                    {
                      className: `w-0 h-0 border-l-[8px] border-r-[8px] border-t-[11px] border-l-transparent border-r-transparent transition-colors duration-200 ${isAligned ? "border-t-[var(--primary)]" : "border-t-[var(--brass)]"}`
                    }
                  )
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  "aria-hidden": "true",
                  className: `pointer-events-none absolute inset-0 rounded-full border-2 transition-colors duration-200 ${isAligned ? "border-[var(--primary)]/45" : "border-[var(--line)]"}`,
                  style: {
                    background: "radial-gradient(circle at 50% 50%, var(--canvas) 0%, var(--surface) 68%, var(--surface-muted) 100%)"
                  }
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "svg",
                {
                  viewBox: "0 0 300 300",
                  className: "relative w-full h-full z-10 will-change-transform",
                  style: {
                    transform: `rotate(${dialAngle}deg)`,
                    transition: isLiveCompass ? "transform 110ms linear" : "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)"
                  },
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "circle",
                      {
                        cx: "150",
                        cy: "150",
                        r: "134",
                        fill: "none",
                        stroke: "var(--line)",
                        strokeWidth: "1"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "circle",
                      {
                        cx: "150",
                        cy: "150",
                        r: "80",
                        fill: "none",
                        stroke: "var(--line)",
                        strokeWidth: "0.9",
                        strokeDasharray: "2 5"
                      }
                    ),
                    Array.from({ length: 72 }).map((_, i) => {
                      const deg = i * 5;
                      const rad = deg * Math.PI / 180;
                      const isCardinal = i % 18 === 0;
                      const isMajor = i % 6 === 0;
                      const rOuter = 134;
                      const rInner = isCardinal ? 118 : isMajor ? 123 : 128;
                      return /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "line",
                        {
                          x1: 150 + rInner * Math.sin(rad),
                          y1: 150 - rInner * Math.cos(rad),
                          x2: 150 + rOuter * Math.sin(rad),
                          y2: 150 - rOuter * Math.cos(rad),
                          stroke: i === 0 ? "var(--primary)" : isCardinal ? "var(--ink)" : "var(--ink-muted)",
                          strokeWidth: isCardinal ? 2.4 : isMajor ? 1.5 : 0.9,
                          opacity: isCardinal ? 0.95 : isMajor ? 0.65 : 0.32
                        },
                        i
                      );
                    }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "150", cy: "38", r: "2.4", fill: "var(--primary)" }),
                    [
                      { label: "ش", x: 150, y: 52, color: "var(--primary)", size: 16 },
                      { label: "ق", x: 248, y: 150, color: "var(--ink-muted)", size: 14 },
                      { label: "ج", x: 150, y: 248, color: "var(--ink-muted)", size: 14 },
                      { label: "غ", x: 52, y: 150, color: "var(--ink-muted)", size: 14 }
                    ].map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "text",
                      {
                        x: c.x,
                        y: c.y,
                        textAnchor: "middle",
                        dominantBaseline: "central",
                        fill: c.color,
                        fontSize: c.size,
                        fontWeight: "700",
                        transform: `rotate(${-dialAngle} ${c.x} ${c.y})`,
                        children: c.label
                      },
                      c.label
                    )),
                    [
                      { label: "٤٥°", x: 219.3, y: 80.7 },
                      { label: "١٣٥°", x: 219.3, y: 219.3 },
                      { label: "٢٢٥°", x: 80.7, y: 219.3 },
                      { label: "٣١٥°", x: 80.7, y: 80.7 }
                    ].map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "text",
                      {
                        x: d.x,
                        y: d.y,
                        textAnchor: "middle",
                        dominantBaseline: "central",
                        fill: "var(--ink-muted)",
                        fontSize: "9.5",
                        fontWeight: "600",
                        opacity: "0.7",
                        transform: `rotate(${-dialAngle} ${d.x} ${d.y})`,
                        children: d.label
                      },
                      d.label
                    ))
                  ]
                }
              ),
              !isAtKaaba && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "svg",
                {
                  viewBox: "0 0 300 300",
                  "aria-hidden": "true",
                  className: "pointer-events-none absolute inset-0 w-full h-full z-10 will-change-transform",
                  style: {
                    transform: `rotate(${needleAngle}deg)`,
                    transition: isLiveCompass ? "transform 110ms linear" : "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)"
                  },
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "polygon",
                      {
                        points: "150,4 142,16 158,16",
                        fill: isAligned ? "var(--primary)" : "var(--brass)"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "line",
                      {
                        x1: "150",
                        y1: "150",
                        x2: "150",
                        y2: "198",
                        stroke: isAligned ? "var(--primary)" : "var(--brass)",
                        strokeWidth: "2.5",
                        strokeLinecap: "round",
                        opacity: "0.28"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "line",
                      {
                        x1: "150",
                        y1: "150",
                        x2: "150",
                        y2: "82",
                        stroke: isAligned ? "var(--primary)" : "var(--brass)",
                        strokeWidth: "3.5",
                        strokeLinecap: "round"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "polygon",
                      {
                        points: "150,62 138,89 150,82 162,89",
                        fill: isAligned ? "var(--primary)" : "var(--brass)"
                      }
                    )
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pointer-events-none absolute inset-0 m-auto z-20 w-[20%] h-[20%] min-w-[50px] min-h-[50px] rounded-full bg-[var(--surface)] border-2 border-[var(--line)] shadow-sm flex flex-col items-center justify-center gap-0.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-4 h-4 sm:w-5 sm:h-5 rounded-[3px] bg-[#181614] border-t-[3px] border-[#D9B96D] ring-1 ring-white/15 shadow-xs" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] font-bold text-[var(--ink-muted)] tabular-nums leading-none mt-0.5", children: [
                  toArabicDigits(Math.round(activeHeading)),
                  "°"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-2 sm:gap-4 w-full border-t border-[var(--line)] pt-5 text-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-[var(--canvas)] py-3 px-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)]", children: "زاوية القبلة" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-bold text-xl sm:text-2xl tabular-nums mt-0.5 text-[var(--primary)]", children: [
                  toArabicDigits(Math.round(qiblaBearing)),
                  "°"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-[var(--canvas)] py-3 px-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)]", children: "الاتجاه" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-base sm:text-lg mt-1 leading-tight", children: cardinal })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl bg-[var(--canvas)] py-3 px-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-[11px] text-[var(--ink-muted)]", children: "المسافة" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-bold text-base sm:text-lg tabular-nums mt-1 leading-tight", children: toArabicDigits(formatDistanceKm(distanceKm)) })
              ] })
            ] }),
            isLiveCompass && needsCalibration && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full rounded-2xl border border-[var(--brass)]/40 bg-[var(--brass-soft)] p-3.5 text-right flex items-start gap-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 text-[var(--brass)] shrink-0 mt-0.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-xs leading-relaxed text-[var(--ink)]", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold", children: "يرجى معايرة البوصلة:" }),
                " حرّك الهاتف في الهواء على شكل الرقم ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "٨" }),
                " مبتعداً عن الأجسام المعدنية والمغناطيس للحصول على أعلى دقة."
              ] })
            ] }),
            sensorMode === "ios_needs_permission" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full max-w-sm space-y-2 pt-2 border-t border-[var(--line)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: requestIosCompassPermission,
                  className: "w-full h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer hover:opacity-90 transition-opacity",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-4 h-4" }),
                    "تفعيل بوصلة الهاتف"
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] text-center leading-relaxed", children: "يلزم منح إذن مستشعر الاتجاه على أجهزة iPhone و iPad." })
            ] }),
            !isLiveCompass && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full max-w-md space-y-3 pt-4 border-t border-[var(--line)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between text-xs text-[var(--ink-muted)]", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1.5 font-medium text-[var(--ink)]", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "w-3.5 h-3.5 text-[var(--primary)]" }),
                  "معايرة يدوية لاتجاه الجهاز"
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => setManualOffset(0),
                    className: "inline-flex items-center gap-1 hover:text-[var(--ink)] cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3 h-3" }),
                      "إعادة ضبط"
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "range",
                  "aria-label": "زاوية توجيه الجهاز يدوياً",
                  min: 0,
                  max: 359,
                  value: manualOffset,
                  onChange: (e) => setManualOffset(Number(e.target.value)),
                  className: "w-full accent-[var(--primary)] cursor-pointer"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-4 gap-2", children: [
                { label: "شمال ٠°", val: 0 },
                { label: "شرق ٩٠°", val: 90 },
                { label: "جنوب ١٨٠°", val: 180 },
                { label: "غرب ٢٧٠°", val: 270 }
              ].map((preset) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setManualOffset(preset.val),
                  className: `h-8 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${manualOffset === preset.val ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]" : "border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)] hover:text-[var(--ink)]"}`,
                  children: preset.label
                },
                preset.val
              )) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] text-center leading-relaxed", children: manualHint })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)] pt-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(WifiOff, { className: "w-3.5 h-3.5" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حساب القبلة والمدن والحساسات تعمل بالكامل بدون إنترنت" })
            ] })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      LocationSheet,
      {
        open: showLocationSheet,
        onClose: () => {
          if (!isDetectingLocation) {
            setShowLocationSheet(false);
            setLocationFeedback(null);
          }
        },
        disableBackdropClose: false,
        onUseCurrentLocation: handleUseCurrentLocation,
        onOpenCitySearch: () => {
          setShowLocationSheet(false);
          setShowCitySearch(true);
        },
        isDetecting: isDetectingLocation,
        feedback: locationFeedback,
        onFeedbackAction: handleFeedbackAction
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      CitySearchSheet,
      {
        open: showCitySearch,
        onClose: () => setShowCitySearch(false),
        query: cityQuery,
        onQueryChange: setCityQuery,
        cities: filteredCities,
        currentCityLabel,
        onSelectCity: handleSelectCity
      }
    )
  ] });
};
export {
  QiblaScreen
};
