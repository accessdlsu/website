"use client";

import { AlertCircle, CheckCircle, Info } from "lucide-react";
import { NotificationProps } from "./types";

export function Notification({ message, type, onClose }: NotificationProps) {
  const Icon =
    type === "success" ? CheckCircle : type === "error" ? AlertCircle : Info;

  return (
    <div className="notification-container" data-type={type}>
      <Icon className="w-5 h-5 flex-shrink-0" aria-hidden />
      <span>{message}</span>
      <button
        onClick={onClose}
        className="notification-close-btn transition-transform duration-100 touch-manipulation [-webkit-tap-highlight-color:transparent] motion-safe:active:scale-90 [@media(hover:none)]:motion-safe:active:scale-[0.85]"
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}

export { useNotification } from "./useNotification";

export default Notification;

