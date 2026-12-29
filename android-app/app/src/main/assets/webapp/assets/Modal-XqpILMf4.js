import { r as reactExports, O as useBackButton, j as jsxRuntimeExports } from "./index-BJl7sYVU.js";
const Modal = ({
  open,
  onClose,
  children,
  maxWidthClass = "max-w-md",
  alignBottom = false,
  disableBackdropClose = false
}) => {
  const [visible, setVisible] = reactExports.useState(open);
  reactExports.useEffect(() => {
    setVisible(open);
  }, [open]);
  reactExports.useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !disableBackdropClose) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, disableBackdropClose]);
  useBackButton(open && !disableBackdropClose, onClose);
  useBackButton(open && !disableBackdropClose, onClose);
  if (!visible) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      className: `fixed inset-0 z-50 flex ${alignBottom ? "items-end justify-center" : "items-center justify-center p-4"} bg-black/55 backdrop-blur-[2px]`,
      onClick: () => {
        if (!disableBackdropClose) onClose();
      },
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: `w-full ${maxWidthClass} ${alignBottom ? "rounded-t-2xl max-h-[88vh]" : "rounded-2xl max-h-[90vh]"} bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] shadow-2xl overflow-hidden flex flex-col`,
          onClick: (e) => e.stopPropagation(),
          children
        }
      )
    }
  );
};
export {
  Modal as M
};
