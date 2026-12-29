import { j as jsxRuntimeExports } from "./index-BJl7sYVU.js";
import { A as ArrowRight } from "./arrow-right-v0B63ARF.js";
const AppBar = ({
  title,
  subtitle,
  onBack,
  leading,
  actions,
  backgroundColor,
  titleColor,
  iconColor,
  bottom,
  maxWidthClass = "max-w-5xl"
}) => {
  const customStyle = backgroundColor ? { backgroundColor } : void 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "header",
    {
      className: "sticky top-0 lg:top-16 z-20 border-b border-[var(--line)] bg-[var(--canvas)]/95 backdrop-blur-md transition-colors",
      style: customStyle,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${maxWidthClass} mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2 min-w-[44px]", children: leading ?? (onBack ? /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onBack,
              "aria-label": "رجوع",
              className: "w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer",
              style: iconColor ? { color: iconColor } : void 0,
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "w-5 h-5" })
            }
          ) : null) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0 text-center", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "h1",
              {
                className: "font-tajawal font-bold text-lg sm:text-xl text-[var(--ink)] truncate leading-tight",
                style: titleColor ? { color: titleColor } : void 0,
                children: title
              }
            ),
            subtitle && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-[var(--ink-muted)] truncate mt-0.5", children: subtitle })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-end gap-1.5 min-w-[44px] shrink-0", children: actions })
        ] }),
        bottom && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `${maxWidthClass} mx-auto`, children: bottom })
      ]
    }
  );
};
export {
  AppBar as A
};
