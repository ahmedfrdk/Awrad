import { r as reactExports, y as storageService, j as jsxRuntimeExports, t as toArabicDigits, V as Volume2 } from "./index-B2Vfc3ls.js";
import { S as Square } from "./square-Brnk_Tgv.js";
function formatLiveClock() {
  return new Intl.DateTimeFormat("ar-EG", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  }).format(/* @__PURE__ */ new Date());
}
const PrayerAlarmScreen = ({ prayerName, onStop }) => {
  const [currentTime, setCurrentTime] = reactExports.useState(() => formatLiveClock());
  const [audioBlocked, setAudioBlocked] = reactExports.useState(false);
  const audioRef = reactExports.useRef(null);
  const onStopRef = reactExports.useRef(onStop);
  reactExports.useEffect(() => {
    onStopRef.current = onStop;
  }, [onStop]);
  reactExports.useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(formatLiveClock()), 1e3);
    return () => window.clearInterval(timer);
  }, []);
  reactExports.useEffect(() => {
    const sound = storageService.getSelectedAdhanSound().trim();
    const src = sound.includes("/") ? sound : sound.endsWith(".mp3") ? `/alert_sounds/${sound}` : `/alert_sounds/${sound}.mp3`;
    const audio = new Audio(src);
    audio.loop = false;
    audio.onended = () => {
      onStopRef.current();
    };
    audio.onerror = () => {
      setAudioBlocked(true);
    };
    audioRef.current = audio;
    audio.play().then(() => setAudioBlocked(false)).catch(() => setAudioBlocked(true));
    return () => {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.currentTime = 0;
      audioRef.current = null;
    };
  }, []);
  const handlePlayAudio = () => {
    if (!audioRef.current) return;
    audioRef.current.load();
    audioRef.current.play().then(() => setAudioBlocked(false)).catch(() => setAudioBlocked(true));
  };
  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    onStop();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-h-screen relative overflow-hidden bg-gradient-to-b from-[#0C3F35] via-[#082B24] to-[#051B16] flex flex-col items-center justify-center px-6 py-10 text-center select-none text-[#FAF8F2]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "svg",
      {
        "aria-hidden": "true",
        className: "pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] text-[#D9B96D]/[0.06]",
        viewBox: "0 0 200 200",
        fill: "none",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "35", y: "35", width: "130", height: "130", rx: "6", stroke: "currentColor", strokeWidth: "1.2" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "rect",
            {
              x: "35",
              y: "35",
              width: "130",
              height: "130",
              rx: "6",
              transform: "rotate(45 100 100)",
              stroke: "currentColor",
              strokeWidth: "1.2"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "100", cy: "100", r: "46", stroke: "currentColor", strokeWidth: "1" })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 flex flex-col items-center", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-xl font-bold text-[#D9B96D] mb-10 tabular-nums", children: toArabicDigits(currentTime) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-lg sm:text-xl text-[#DCE6E2]/85 mb-2", children: "حان الآن موعد صلاة" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-amiri font-bold text-6xl sm:text-7xl text-white mb-14 leading-tight", children: prayerName }),
      audioBlocked && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "button",
          onClick: handlePlayAudio,
          className: "mb-8 inline-flex items-center gap-2 px-5 h-11 rounded-xl border border-white/25 bg-white/10 hover:bg-white/15 text-sm font-bold cursor-pointer transition-colors",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Volume2, { className: "w-4 h-4 text-[#D9B96D]" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "اضغط لتشغيل صوت الأذان" })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: handleStop,
          "aria-label": "إيقاف الأذان",
          className: "w-24 h-24 rounded-full bg-[#FAF6EE] text-[#0B4F43] hover:bg-white active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-2xl",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Square, { className: "w-8 h-8 fill-current" })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm font-bold text-[#DCE6E2]/90 mt-5", children: "إيقاف الأذان" })
    ] })
  ] });
};
export {
  PrayerAlarmScreen
};
