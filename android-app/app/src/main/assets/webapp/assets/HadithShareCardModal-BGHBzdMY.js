import { Y as AYAH_CARD_THEMES, t as toArabicDigits, r as reactExports, u as useToast, T as useBackButton, j as jsxRuntimeExports, X, S as Share2, U as Download, C as Check, e as Copy, Z as shareCardImage, _ as exportCardImage, $ as copyCardText } from "./index-B2Vfc3ls.js";
import { j as cleanHadithDisplayWhitespace, d as formatHadithForShare } from "./hadithService-Fp_ELRFX.js";
function wrapArabicText(ctx, text, maxWidth) {
  const paragraphs = text.split("\n");
  const lines = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}
function drawRubElHizb(ctx, cx, cy, radius, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.72;
  const side = radius * 1.32;
  ctx.strokeRect(-side / 2, -side / 2, side, side);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-side / 2, -side / 2, side, side);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}
function renderHadithCardToCanvas(canvas, options) {
  var _a, _b;
  const width = 1080;
  const height = 1350;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const theme = AYAH_CARD_THEMES[options.themeId];
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, theme.bgTop);
  grad.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, width - 96, height - 96);
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 3;
  ctx.strokeRect(66, 66, width - 132, height - 132);
  ctx.restore();
  drawRubElHizb(ctx, width / 2, 168, 22, theme.border);
  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(150, 168);
  ctx.lineTo(width / 2 - 58, 168);
  ctx.moveTo(width / 2 + 58, 168);
  ctx.lineTo(width - 150, 168);
  ctx.stroke();
  ctx.restore();
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = theme.accent;
  ctx.font = "700 32px 'Tajawal', 'Amiri', sans-serif";
  const topLabel = ((_a = options.narrator) == null ? void 0 : _a.trim()) ? `عن ${options.narrator.trim()}` : "حديث شريف";
  ctx.fillText(topLabel, width / 2, 238);
  const cleanBody = cleanHadithDisplayWhitespace(options.text);
  const maxTextWidth = width - 164;
  let fontSize = cleanBody.length > 520 ? 34 : cleanBody.length > 340 ? 42 : cleanBody.length > 220 ? 48 : cleanBody.length > 130 ? 56 : 64;
  let lines = [];
  for (let attempt = 0; attempt < 9; attempt++) {
    ctx.font = `700 ${fontSize}px 'Amiri', 'Traditional Arabic', serif`;
    lines = wrapArabicText(ctx, cleanBody, maxTextWidth);
    const estHeight = lines.length * fontSize * 1.78;
    if (estHeight <= 740 || fontSize <= 28) break;
    fontSize -= 2;
  }
  const lineHeight = fontSize * 1.78;
  const totalTextHeight = lines.length * lineHeight;
  const centerY = height / 2 - 8;
  const startY = centerY - totalTextHeight / 2 + lineHeight / 2;
  ctx.font = `700 ${fontSize}px 'Amiri', 'Traditional Arabic', serif`;
  ctx.fillStyle = theme.ink;
  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });
  const metaY = Math.min(height - 235, Math.max(centerY + totalTextHeight / 2 + 78, height - 300));
  ctx.save();
  ctx.strokeStyle = theme.border;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 90, metaY - 52);
  ctx.lineTo(width / 2 + 90, metaY - 52);
  ctx.stroke();
  ctx.restore();
  const metaParts = [options.source];
  if (options.number !== void 0 && options.number > 0) {
    metaParts.push(`رقم ${toArabicDigits(options.number)}`);
  }
  if ((_b = options.grade) == null ? void 0 : _b.trim()) {
    metaParts.push(options.grade.trim());
  }
  ctx.fillStyle = theme.muted;
  ctx.font = "500 26px 'Tajawal', 'Amiri', sans-serif";
  const metaLines = wrapArabicText(ctx, metaParts.join("  ·  "), width - 210).slice(0, 2);
  metaLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, metaY + idx * 38);
  });
  ctx.fillStyle = theme.muted;
  ctx.font = "700 28px 'Amiri', 'Tajawal', serif";
  ctx.fillText("أوراد", width / 2, height - 118);
}
const THEME_IDS = ["parchment", "emerald", "night"];
const HadithShareCardModal = ({
  hadith,
  onClose
}) => {
  const [themeId, setThemeId] = reactExports.useState("parchment");
  const [copied, setCopied] = reactExports.useState(false);
  const canvasRef = reactExports.useRef(null);
  const { showToast } = useToast();
  useBackButton(Boolean(hadith), onClose);
  useBackButton(Boolean(hadith), onClose);
  reactExports.useEffect(() => {
    var _a;
    if (!hadith || !canvasRef.current) return;
    let active = true;
    const draw = () => {
      if (!active || !canvasRef.current) return;
      renderHadithCardToCanvas(canvasRef.current, {
        text: hadith.text,
        source: hadith.source,
        narrator: hadith.narrator,
        number: hadith.number,
        grade: hadith.grade,
        themeId
      });
    };
    draw();
    if ((_a = document.fonts) == null ? void 0 : _a.ready) {
      void document.fonts.ready.then(draw);
    }
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      active = false;
      window.removeEventListener("keydown", onKey);
    };
  }, [hadith, themeId, onClose]);
  if (!hadith) return null;
  const plainText = formatHadithForShare({
    text: hadith.text,
    narrator: hadith.narrator,
    number: hadith.number,
    source: hadith.grade ? `${hadith.source} · ${hadith.grade}` : hadith.source
  });
  const fileName = "awrad-hadith.png";
  const handleDownload = async () => {
    await exportCardImage(canvasRef.current, fileName, "تم حفظ بطاقة الحديث", showToast);
  };
  const handleShare = async () => {
    await shareCardImage(
      canvasRef.current,
      fileName,
      "مشاركة بطاقة الحديث",
      plainText,
      "تم حفظ بطاقة الحديث",
      showToast
    );
  };
  const handleCopyText = async () => {
    const ok = await copyCardText(plainText, "تم نسخ الحديث مع مصدره", showToast);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: "fixed inset-0 z-[75] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] p-0 sm:p-5",
      onClick: onClose,
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "بطاقة مشاركة الحديث",
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl p-4 sm:p-5 space-y-4",
          onClick: (e) => e.stopPropagation(),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-tajawal font-bold text-base", children: "بطاقة مشاركة الحديث" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--ink-muted)] mt-0.5", children: hadith.source })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: onClose,
                  "aria-label": "إغلاق",
                  className: "w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-4 h-4" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "rounded-xl overflow-hidden border border-[var(--line)] bg-[var(--canvas)] flex items-center justify-center p-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "canvas",
              {
                ref: canvasRef,
                className: "w-full max-w-[290px] aspect-[4/5] rounded-lg shadow-sm"
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-2", children: THEME_IDS.map((id) => {
              const t = AYAH_CARD_THEMES[id];
              const active = themeId === id;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setThemeId(id),
                  className: `h-10 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${active ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]" : "border-[var(--line)] bg-[var(--canvas)] text-[var(--ink-muted)]"}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: "w-4 h-4 rounded-full border shrink-0",
                        style: { backgroundColor: t.bgTop, borderColor: t.border }
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: t.label })
                  ]
                },
                id
              );
            }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => void handleShare(),
                  className: "flex-1 h-11 rounded-xl bg-[var(--primary)] text-white dark:text-[#0B1210] text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "w-4 h-4" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "مشاركة البطاقة" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => void handleDownload(),
                  "aria-label": "حفظ كصورة",
                  className: "h-11 px-4 rounded-xl border border-[var(--line)] bg-[var(--canvas)] text-sm font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--surface-muted)] cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Download, { className: "w-4 h-4" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "حفظ" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => void handleCopyText(),
                  "aria-label": "نسخ النص",
                  className: "h-11 w-11 rounded-xl border border-[var(--line)] bg-[var(--canvas)] inline-flex items-center justify-center hover:bg-[var(--surface-muted)] cursor-pointer shrink-0",
                  children: copied ? /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "w-4 h-4 text-[var(--primary)]" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "w-4 h-4" })
                }
              )
            ] })
          ]
        }
      )
    }
  );
};
export {
  HadithShareCardModal as H
};
