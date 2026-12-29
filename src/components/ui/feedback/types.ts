import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** Severity shared by every feedback primitive. */
export type FeedbackTone = "success" | "error" | "info" | "warning";

/** One queued toast. `duration` drives the burn-down rail. */
export interface ToastItem {
  id: string;
  tone: FeedbackTone;
  title: string;
  description?: string;
  duration: number;
  leaving: boolean;
}

export interface ToastProps {
  tone?: FeedbackTone;
  title: string;
  description?: string;
  /** Body content; wins over `description` when both are given. */
  children?: ReactNode;
  /** Milliseconds the fuse takes to burn down; null turns it off (a persistent
      panel). */
  duration?: number | null;
  leaving?: boolean;
  onClose?: () => void;
  /** "toast" floats and counts down; "inline" sits in flow with the same panel
      and collapses when dismissed. */
  variant?: "toast" | "inline";
  /** Inline only: start collapsed. */
  defaultOpen?: boolean;
  className?: string;
}

export interface ToastViewportProps {
  children: ReactNode;
  /** Pin the stack to the bottom-right of the viewport instead of flowing inline. */
  fixed?: boolean;
  className?: string;
}

export interface InlineAlertProps {
  tone?: FeedbackTone;
  title: string;
  children?: ReactNode;
  onClose?: () => void;
  /** Start collapsed (the reveal runs when it flips to true). */
  defaultOpen?: boolean;
  className?: string;
}

export interface EmptyStateCardProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export interface AuthLockNoticeProps {
  /** Telemetry-bar status code. Default "401 UNAUTHORIZED". */
  code?: string;
  /** Small mono line in the reason strip. Default "@dlsu.edu.ph". */
  reason?: string;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export interface SkeletonBlockProps {
  /** Bar count; the widths cycle so the stack never looks like a barcode. */
  lines?: number;
  className?: string;
}

export interface ProgressBarProps {
  /** 0–100. Omit for the indeterminate run. */
  value?: number;
  label?: string;
  /** Cell count of the bargraph. Default 32. */
  cells?: number;
  className?: string;
}

export interface BarSpinnerProps {
  label?: string;
  className?: string;
}

export interface ErrorStateProps {
  title?: string;
  description?: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
}

/** Style object that carries the CSS custom properties the keyframes read. */
export type RailStyle = CSSProperties & { "--fb-rail": string };
export type BarStyle = CSSProperties & { "--fb-i": number };
/** Stagger index for the ErrorState dropout wave. */
export type StaggerStyle = CSSProperties & { "--i": number };

export interface NotFoundProps {
  requestedPath?: string;
  title?: string;
  description?: string;
  homeHref?: string;
  homeLabel?: string;
  exploreHref?: string;
  exploreLabel?: string;
  /** "page" = full-bleed layout for app/not-found.tsx, "card" = embedded specimen. */
  variant?: "page" | "card";
  className?: string;
}
