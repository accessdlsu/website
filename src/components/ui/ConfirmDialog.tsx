"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";
import s from "./ConfirmDialog.module.css";

interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title = "Confirm Action",
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    element.showModal();
    return () => element.close();
  }, [open]);

  useLayoutEffect(() => {
    if (open && busy) dialog.current?.focus();
    if (open && !busy) dialog.current?.querySelector("button")?.focus();
  }, [open, busy]);

  if (!open) return null;

  return (
    <dialog
      ref={dialog}
      className={s.overlay}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") event.stopPropagation();
        if (event.key !== "Tab") return;
        const buttons = event.currentTarget.querySelectorAll("button");
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (busy || event.target === (event.shiftKey ? first : last)) {
          event.preventDefault();
          if (!busy) (event.shiftKey ? last : first).focus();
        }
      }}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-msg`}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) {
          onCancel();
        }
      }}
    >
      <div className={s.dialog}>
        <div className={s.head}>
          <div className={s.titleWrap}>
            <span aria-hidden="true" className={s.kicker}>
              <AlertTriangle size={12} aria-hidden="true" />
              Confirm Required
            </span>
            <h3 id={`${id}-title`} className={s.title}>
              {title}
            </h3>
          </div>
          <button
            type="button"
            className={s.closeBtn}
            aria-label="Cancel and close"
            disabled={busy}
            onClick={onCancel}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <p id={`${id}-msg`} className={s.message}>
          {message}
        </p>

        <div className={s.actions}>
          <button
            type="button"
            className={`${s.key} ${s.outline}`}
            disabled={busy}
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`${s.key} ${s.destructive}`}
            disabled={busy}
            onClick={onConfirm}
          >
            <span aria-live="polite">{busy ? "Processing..." : confirmLabel}</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
