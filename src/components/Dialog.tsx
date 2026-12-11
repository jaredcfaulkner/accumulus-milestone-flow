import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Figma "Modal/Modal" with its three slots: DialogTitle, DialogContent, DialogActions.
 * Sizes follow the library's Modal Styles: Medium (600px) and Large (750px).
 * Handles focus, Escape and backdrop clicks so every modal in the flow behaves the same.
 */
export function Dialog({
  open,
  onClose,
  title,
  size = "md",
  actions,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  size?: "md" | "lg";
  actions: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<Element | null>(null);
  // Keep the latest onClose without re-running the open effect (which would move focus on every render).
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement;
    const first = panel.current?.querySelector<HTMLElement>("input, select, textarea, button:not([disabled])");
    first?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current();
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>("input, select, textarea, button:not([disabled]), [tabindex='0']");
      if (!items.length) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstItem) {
        e.preventDefault();
        lastItem.focus();
      } else if (!e.shiftKey && document.activeElement === lastItem) {
        e.preventDefault();
        firstItem.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      (returnFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="ac-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={panel} className={`ac-dialog ac-dialog--${size}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId} className="ac-dialog__title">
          {title}
        </h2>
        <div className="ac-dialog__content">{children}</div>
        <div className="ac-dialog__actions">{actions}</div>
      </div>
    </div>,
    document.body,
  );
}
