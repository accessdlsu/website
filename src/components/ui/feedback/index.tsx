"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleAlert,
  Compass,
  House,
  Info,
  Inbox,
  RefreshCw,
  TriangleAlert,
  X,
} from "lucide-react";
import {
  BlockBg,
  BTN_BASE,
  BTN_SIZE,
  BTN_VARIANT,
  Rivets,
} from "../ButtonPlate";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import type {
  AuthLockNoticeProps,
  BarSpinnerProps,
  BarStyle,
  EmptyStateCardProps,
  ErrorStateProps,
  FeedbackTone,
  InlineAlertProps,
  NotFoundProps,
  ProgressBarProps,
  RailStyle,
  SkeletonBlockProps,
  StaggerStyle,
  ToastProps,
  ToastViewportProps,
} from "./types";
import { FeedbackStyles } from "./styles";

// ---------------------------------------------------------------------------
// Tone table. One place decides hue + edge + icon so every primitive stays in
// sync when a colour changes.
// ---------------------------------------------------------------------------

const TONE: Record<
  FeedbackTone,
  { icon: LucideIcon; text: string; border: string; fill: string; edge: string }
> = {
  success: {
    icon: Check,
    text: "text-[#a3e635]",
    border: "border-[#4e8d1f]/45",
    fill: "bg-[#4e8d1f]/10",
    edge: "bg-[#4e8d1f]",
  },
  error: {
    icon: CircleAlert,
    text: "text-[#f87171]",
    border: "border-[#f87171]/40",
    fill: "bg-[#f87171]/10",
    edge: "bg-[#dc2626]",
  },
  info: {
    icon: Info,
    text: "text-[#93c5fd]",
    border: "border-[#93c5fd]/35",
    fill: "bg-[#93c5fd]/10",
    edge: "bg-[#2563eb]",
  },
  warning: {
    icon: TriangleAlert,
    text: "text-[#fcd34d]",
    border: "border-[#fcd34d]/35",
    fill: "bg-[#fcd34d]/10",
    edge: "bg-[#d97706]",
  },
};

const MICRO =
  "[font-family:var(--font-manrope)] text-[10px] font-semibold uppercase leading-none tracking-[0.18em]";
const BODY = "[font-family:var(--font-manrope)] text-sm leading-relaxed";

// ---------------------------------------------------------------------------
// 1. Toast — a fuse burns down in discrete cells while the message is up, and
//    the panel is wiped out sideways when it leaves. Every part is a one-shot
//    paint or a transform on a tiny element: a stack of N costs N small layers,
//    never a layout pass per frame.
// ---------------------------------------------------------------------------

export function Toast({
  tone = "info",
  title,
  description,
  children,
  duration = 5000,
  leaving = false,
  onClose,
  variant = "toast",
  defaultOpen = true,
  className = "",
}: ToastProps) {
  const [open, setOpen] = useState(defaultOpen);
  const inline = variant === "inline";
  const meta = TONE[tone];
  const Icon = meta.icon;
  const body = children ?? description;
  const counted = !inline && duration != null;

  const panel = (
    <div
      role={inline ? undefined : "status"}
      aria-live={inline ? undefined : "polite"}
      style={counted ? ({ "--fb-rail": `${duration}ms` } as RailStyle) : undefined}
      className={`relative w-full border ${
        inline
          ? "rounded-[4px] bg-[#101210] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.95)]"
          : "max-w-sm rounded-[4px] bg-[#101210] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.95)]"
      } ${!inline && counted ? (leaving ? "fb-toast-out" : "fb-toast-in") : ""} ${meta.border} ${className}`}
    >
      <span aria-hidden className={`absolute inset-0 rounded-[inherit] opacity-40 ${meta.fill}`} />
      {inline ? (
        <>
          {/* Same left column as the toast fuse — same cell mask, same 3px
              box — held at full height: an inline alert persists, so there
              is no countdown to drain. */}
          <span
            aria-hidden
            className={`fb-alert-margin absolute inset-y-0 left-0 w-[3px] ${meta.edge}`}
          />
        </>
      ) : (
        <>
          {/* Fuse: one 3px masked channel, drained by a stepped scaleY at the same
              number of milliseconds as the dismiss timer in useToasts(). The mask
              stays on the channel so the cells keep their size as it shortens. */}
          {counted ? (
            <span aria-hidden className="fb-fuse-mask absolute inset-y-0 left-0 w-[3px]">
              <span className={`fb-fuse absolute inset-0 ${meta.edge}`} />
            </span>
          ) : null}
        </>
      )}

      <div
        className="relative flex items-start gap-3 py-3 pl-4 pr-3.5"
      >
        <span
          aria-hidden
          className={`fb-toast-icon mt-0.5 grid size-6 shrink-0 place-items-center rounded-[3px] border bg-black/40 ${meta.text} ${meta.border}`}
        >
          <Icon className="size-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className={`${MICRO} text-white`}>{title}</p>
          {body ? <div className={`${BODY} mt-1.5 text-zinc-400`}>{body}</div> : null}
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={() => {
              if (inline) setOpen(false);
              onClose();
            }}
            aria-label={inline ? "Dismiss alert" : "Dismiss notification"}
            className="-mt-0.5 -mr-1 grid size-6 shrink-0 place-items-center rounded-[3px] fb-tap text-zinc-500 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5fa526]"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        ) : null}
      </div>
    </div>
  );

  if (inline) {
    return (
      <div
        data-open={open ? "true" : "false"}
        aria-hidden={open ? undefined : true}
        className="fb-alert w-full"
      >
        <FeedbackStyles />
        <div className="fb-alert-rows">
          <div className="min-h-0 overflow-hidden">
            <div className="fb-alert-body">{panel}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <FeedbackStyles />
      {panel}
    </>
  );
}

/** Stack container. `fixed` pins it to the viewport for real pages. */
export function ToastViewport({
  children,
  fixed = false,
  className = "",
}: ToastViewportProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className={`z-50 flex w-full flex-col gap-2 ${
        fixed ? "pointer-events-none fixed right-6 top-6 items-end" : "items-center"
      } ${className}`}
    >
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. InlineAlert — the inline face of Toast: one panel implementation, the
//    name in-flow banners keep. The reveal paints while the layout moves once.
// ---------------------------------------------------------------------------

export function InlineAlert(props: InlineAlertProps) {
  return <Toast variant="inline" {...props} />;
}

// ---------------------------------------------------------------------------
// 3. EmptyStateCard — glyph bobs inside a dashed ring that turns once every
//    26 seconds; the CTA arrow nudges on hover.
// ---------------------------------------------------------------------------

export function EmptyStateCard({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onAction,
  className = "",
}: EmptyStateCardProps) {
  return (
    <div
      className={`relative flex flex-col items-center px-6 py-10 text-center ${className}`}
    >
      <FeedbackStyles />
      <span
        aria-hidden
        className="fb-orbit pointer-events-none absolute top-6 size-[74px] rounded-full border border-dashed border-[#4e8d1f]/40"
      />
      <span className="fb-bob relative grid size-12 place-items-center rounded-[4px] border border-white/15 bg-white/[0.04] text-[#a3e635]">
        <Icon className="size-5" aria-hidden />
      </span>
      <p className={`${MICRO} mt-5 text-white`}>{title}</p>
      {description ? (
        <p className={`${BODY} mt-2 max-w-sm text-zinc-400`}>{description}</p>
      ) : null}
      {actionLabel ? (
        <button
          type="button"
          onClick={onAction}
          className={`group/cta mt-5 ${BTN_BASE} ${BTN_SIZE.sm} ${BTN_VARIANT.outline}`}
        >
          {actionLabel}
          <ArrowRight
            className="size-3.5 transition-transform duration-150 group-hover/cta:translate-x-1"
            aria-hidden
          />
        </button>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. AuthLockNotice — an access-control console: four corner brackets instead of a
//    border, a 12-cell red state meter and blinking LED on the rail, an 11×12 grid
//    of 5px blocks that draws the padlock, and pixel caps for the status line. One
//    diagonal scan on mount; hovering the sensor is the only way to replay it.
// ---------------------------------------------------------------------------

// Padlock glyph, 11 wide × 12 tall, MSB = column 0 (bit 10). Shackle r0-r3,
// body r4-r11, round keyhole r6-r8, keyhole slot r9-r10.
const GATE_MASK = [
  0b00011111000,
  0b00110001100,
  0b00100000100,
  0b00100000100,
  0b11111111111,
  0b11111111111,
  0b11110001111,
  0b11110001111,
  0b11110001111,
  0b11111011111,
  0b11111011111,
  0b11111111111,
];
const GATE_COLS = 11;
const METER_CELLS = 12;

const PIXEL_FONT = { fontFamily: "var(--font-pixel)" } as const;
const BRACKET = "pointer-events-none absolute size-3 border-[#4e8d1f]/70";

export function AuthLockNotice({
  title = "Sign in to continue",
  description = "This area is restricted to @dlsu.edu.ph accounts.",
  actionLabel = "Sign in with Google",
  reason = "@dlsu.edu.ph",
  code = "401",
  onAction,
  className,
}: AuthLockNoticeProps) {
  return (
    <div className={`relative w-full bg-[#101210] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.95)] ${className}`}>
      <FeedbackStyles />

      {/* reticle brackets — the frame is four corners, not a border */}
      <span aria-hidden className={`${BRACKET} left-0 top-0 border-l-2 border-t-2`} />
      <span aria-hidden className={`${BRACKET} right-0 top-0 border-r-2 border-t-2`} />
      <span aria-hidden className={`${BRACKET} bottom-0 left-0 border-b-2 border-l-2`} />
      <span aria-hidden className={`${BRACKET} bottom-0 right-0 border-b-2 border-r-2`} />

      <div className="relative overflow-hidden ring-1 ring-inset ring-white/[0.07]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.022) 0 1px, transparent 1px 3px)",
          }}
        />

        {/* top rail: LED · pixel label · 12-cell state meter · code */}
        <div className="relative flex items-center gap-2.5 border-b border-white/10 px-3.5 py-2">
          <span className="fb-gate-led size-[6px] shrink-0 rounded-full bg-[#f87171]" aria-hidden />
          <span style={PIXEL_FONT} className="text-[7px] uppercase text-[#a3e635]">
            auth_lock
          </span>
          <span aria-hidden className="flex flex-1 items-center justify-end gap-[3px]">
            {Array.from({ length: METER_CELLS }, (_, i) => (
              <span
                key={i}
                data-on={i < 3 ? 1 : 0}
                className="fb-gate-cell h-[7px] w-[4px]"
                style={{ "--i": i } as CSSProperties}
              />
            ))}
          </span>
          <span style={PIXEL_FONT} className="shrink-0 text-[7px] tabular-nums text-[#a3e635]/80">
            {code}
          </span>
        </div>

        <div className="relative flex items-start gap-4 px-3.5 py-4">
          {/* sensor — the hero */}
          <div
            aria-hidden
            className="relative shrink-0 bg-black/55 p-[7px] shadow-[inset_0_1px_6px_rgba(0,0,0,0.9)] ring-1 ring-inset ring-white/10"
          >
            <div
              className="fb-gate-matrix grid grid-cols-11 gap-[2px]"
              style={{ background: "radial-gradient(circle at 50% 58%, rgba(78,141,31,0.16), transparent 72%)" }}
            >
              {GATE_MASK.flatMap((row, r) =>
                Array.from({ length: GATE_COLS }, (_, c) => {
                  const on = (row >> (GATE_COLS - 1 - c)) & 1;
                  return (
                    <span
                      key={`${r}-${c}`}
                      data-on={on}
                      className="fb-gate-dot size-[5px]"
                      style={{ "--r": r, "--c": c } as CSSProperties}
                    />
                  );
                }),
              )}
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <p style={PIXEL_FONT} className="text-[11px] uppercase leading-none text-[#a3e635]">
              access denied
            </p>
            <p className="mt-2.5 [font-family:var(--font-manrope)] text-[15px] font-semibold leading-snug text-zinc-100">{title}</p>
            <p className="mt-1 max-w-[44ch] [font-family:var(--font-manrope)] text-[13px] leading-relaxed text-zinc-400">{description}</p>

            {actionLabel ? (
              <button
                type="button"
                onClick={onAction}
                className={`${BTN_BASE} ${BTN_SIZE.sm} ${BTN_VARIANT.primary} mt-3.5 self-start`}
              >
                <BlockBg tone="primary" />
                {actionLabel}
                <Rivets />
              </button>
            ) : null}
          </div>
        </div>

        {/* reason strip */}
        <div className="relative flex items-center gap-2 border-t border-white/10 bg-black/30 px-3.5 py-1.5 [font-family:var(--font-manrope)] text-[9px] uppercase tracking-[0.22em] text-zinc-500">
          <span className="shrink-0">requires</span>
          <span aria-hidden className="h-px flex-1 bg-white/10" />
          <span className="truncate text-[#a3e635]">{reason}</span>
          <span aria-hidden className="fb-gate-caret inline-block size-[5px] bg-[#a3e635]" />
        </div>
      </div>
    </div>
  );
}

// 5. SkeletonBlock — a single specular band sweeps the whole stack while the bars
//    themselves never move; six fixed widths keep it off a barcode.
// ---------------------------------------------------------------------------

const SKELETON_WIDTHS = [92, 74, 88, 63, 80, 70];

export function SkeletonBlock({ lines = 4, className = "" }: SkeletonBlockProps) {
  return (
    <div className={`w-full space-y-2.5 ${className}`} aria-hidden>
      <FeedbackStyles />
      {Array.from({ length: lines }, (_, i) => (
        <span
          key={i}
          className="fb-shimmer block h-3 rounded-[2px] [background-image:linear-gradient(90deg,rgba(255,255,255,0.05)_0%,rgba(255,255,255,0.17)_50%,rgba(255,255,255,0.05)_100%)]"
          style={{ width: `${SKELETON_WIDTHS[i % SKELETON_WIDTHS.length]}%` }}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 6. ProgressBar — indeterminate sweeps a single bright slab across the track;
//    determinate fills and keeps a pulsing head so it never looks frozen.
// ---------------------------------------------------------------------------

export function ProgressBar({ value, label, cells = 32, className = "" }: ProgressBarProps) {
  const indeterminate = value === undefined;
  const pct = Math.max(0, Math.min(100, value ?? 0));
  const lit = indeterminate ? 0 : Math.round((pct / 100) * cells);

  return (
    <div className={`w-full ${className}`}>
      <FeedbackStyles />

      <div className="mb-2 flex items-end justify-between gap-3">
        <span className={`${MICRO} text-zinc-400`}>{label ?? "Progress"}</span>
        {indeterminate ? (
          <span aria-hidden className="flex items-end gap-[2px] pb-[1px]">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="fb-blk-dot h-[7px] w-[3px] bg-[#4e8d1f]"
                style={{ "--i": i } as CSSProperties}
              />
            ))}
          </span>
        ) : (
          <span
            className="flex items-baseline text-[10px] leading-none text-zinc-200"
            style={{ fontFamily: "var(--font-pixel)" }}
          >
            <span className="tracking-[0.02em]">
              {Math.round(pct)}
            </span>
            <span className="text-[8px] text-zinc-400">%</span>
          </span>
        )}
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={indeterminate ? undefined : Math.round(pct)}
        aria-label={label ?? "Progress"}
        style={{ "--cells": cells } as CSSProperties}
        className="relative flex items-stretch gap-[2px] overflow-hidden rounded-[2px] border border-white/10 bg-black/30 p-[3px]"
      >
        {Array.from({ length: cells }).map((_, i) => (
          <span
            key={i}
            aria-hidden
            className={[
              "fb-blk-cell",
              !indeterminate && i < lit ? "fb-blk-on" : "",
              !indeterminate && lit > 0 && i === lit - 1 ? "fb-blk-head" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          />
        ))}

        {indeterminate ? (
          <span aria-hidden className="fb-blk-run">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} />
            ))}
          </span>
        ) : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 7. BarSpinner — three bars scaling in sequence; the only primitive whose
//    motion is a delay ladder rather than a transform on the whole element.
// ---------------------------------------------------------------------------

export function BarSpinner({ label, className = "" }: BarSpinnerProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 ${className}`}
      role="status"
      aria-live="polite"
    >
      <FeedbackStyles />
      <span className="flex h-4 items-center gap-[3px]" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="fb-bar block h-4 w-[3px] rounded-full bg-[#a3e635]"
            style={{ "--fb-i": i } as BarStyle}
          />
        ))}
      </span>
      {label ? <span className={`${MICRO} text-zinc-400`}>{label}</span> : null}
    </span>
  );
}

// ---------------------------------------------------------------------------
// 8. ErrorState — the sign is losing signal: the title is a pixel reader board
//    and a wave of dropouts crosses it glyph by glyph, while the status LED
//    keeps a hardware blink. Opacity/transform only, one long cycle.
// ---------------------------------------------------------------------------

export function ErrorState({
  title = "Something broke",
  description = "The request came back empty. Retrying usually fixes it.",
  retryLabel = "Retry",
  onRetry,
  className = "",
}: ErrorStateProps) {
  let index = 0;

  return (
    <div
      className={`flex flex-col items-stretch rounded-[4px] bg-[#f87171]/[0.06] px-5 py-5 text-center shadow-[0_0_0_1.5px_rgba(248,113,113,0.28)] ${className}`}
    >
      <FeedbackStyles />

      {/* Status rail — the LED is the only part of the panel still running. */}
      <div className="flex items-center justify-between gap-3 pb-3 shadow-[0_1px_0_rgba(255,255,255,0.08)]">
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className="fb-err-led size-1.5 rounded-full bg-[#f87171]"
          />
          <span className={`${MICRO} text-[#f87171]`}>ERR // 0x4E1</span>
        </span>
        <span className={`${MICRO} text-zinc-500`}>No signal</span>
      </div>

      {/* Reader board — its own dark plate with static scanlines, so the sign
          reads as a display in both themes instead of white text on the page. */}
      <div className="fb-err-strike relative mt-5 overflow-hidden rounded-[3px] bg-black/50 px-3 py-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)] [background-image:repeating-linear-gradient(0deg,rgba(255,255,255,0.04)_0_1px,transparent_1px_3px)]">
        {/* The beam that causes the dropouts: a 2px scan crossing in step with
            the wave. The track is full-width, so translateX(100%) is exactly
            one board width and the whole thing stays on the compositor. */}
        <span aria-hidden className="fb-err-scan-track pointer-events-none absolute inset-0">
          <span className="fb-err-scan absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-transparent via-[#f87171]/25 to-transparent" />
        </span>
        <span className="sr-only">{title}</span>
        <span
          aria-hidden
          className="flex flex-wrap items-center justify-center gap-x-[0.55em] gap-y-1 text-[11px] uppercase leading-[1.6] text-white [font-family:var(--font-pixel)]"
        >
          {title
            .split(" ")
            .filter(Boolean)
            .map((word, wordIndex) => (
              <span key={wordIndex} className="inline-flex whitespace-nowrap">
                {[...word].map((char) => {
                  const i = index++;
                  return (
                    <span
                      key={i}
                      className="fb-err-char"
                      style={{ "--i": i } as StaggerStyle}
                    >
                      {char}
                    </span>
                  );
                })}
              </span>
            ))}
        </span>
      </div>

      <p className={`${BODY} mt-4 text-zinc-400`}>{description}</p>

      {retryLabel ? (
        <button
          type="button"
          onClick={onRetry}
          className={`group/retry mt-4 inline-flex items-center gap-2 self-center rounded-[4px] px-3 py-2 [font-family:var(--font-manrope)] text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-200 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)] fb-tap hover:text-white hover:shadow-[inset_0_0_0_1px_rgba(248,113,113,0.5)] active:shadow-[inset_0_0_0_1px_rgba(248,113,113,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5fa526]`}
        >
          <RefreshCw
            className="size-3.5 transition-transform duration-300 group-hover/retry:rotate-180 group-active/retry:rotate-180"
            aria-hidden
          />
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 9. NotFound — a full-bleed route dead end. The 404 is drawn in the pixel
//    face with a hard offset shadow, a scanline keeps sweeping it looking for
//    the page, and a faint grid sits behind everything. "page" is the real
//    app/not-found.tsx layout; "card" is the embedded specimen.
// ---------------------------------------------------------------------------

const FALLBACK_ROUTES = [
  { href: "/events", label: "/events" },
  { href: "/academics", label: "/academics" },
  { href: "/about-us", label: "/about-us" },
  { href: "/officers", label: "/officers" },
];

export function NotFound({
  requestedPath,
  title = "This page walked off campus",
  description = "The link is dead, renamed, or never existed. The header search and the shortcuts below still work.",
  homeHref = "/",
  homeLabel = "Back to home",
  exploreHref,
  exploreLabel = "Explore events",
  variant = "card",
  className = "",
}: NotFoundProps) {
  const page = variant === "page";
  const pathname = usePathname();
  // Next renders its own 404 through the internal /_not-found route; the pretty route
  // used by the short-link resolver also passes its own path, so both are filtered out.
  const isInternalPath =
    !pathname || pathname.startsWith("/_") || pathname === "/route-not-found";
  const shownPath = requestedPath ?? (page && !isInternalPath ? pathname : undefined);

  return (
    <section
      className={`relative isolate overflow-hidden bg-[#080a08] ${
        page
          ? "flex min-h-[min(660px,74svh)] flex-col justify-center px-6 py-14 sm:px-10 sm:py-20"
          : "rounded-[4px] border border-white/15 px-6 py-10"
      } ${className}`}
    >
      <FeedbackStyles />

      <div aria-hidden className="fb404-grid pointer-events-none absolute inset-0" />
      <div aria-hidden className="fb404-vignette pointer-events-none absolute inset-0" />
      <span aria-hidden className="fb404-corner left-3 top-3 border-l border-t" />
      <span aria-hidden className="fb404-corner right-3 top-3 border-r border-t" />
      <span aria-hidden className="fb404-corner bottom-3 left-3 border-b border-l" />
      <span aria-hidden className="fb404-corner bottom-3 right-3 border-b border-r" />

      <div className="relative flex flex-wrap items-center justify-between gap-2 [font-family:var(--font-manrope)] text-[9px] uppercase tracking-[0.3em] text-[#5f7d47]">
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className="size-1.5 rounded-full bg-[#a3e635] shadow-[0_0_10px_rgba(163,230,53,0.8)]"
          />
          err_route_not_found
        </span>
        <span className="tabular-nums">status 404 · 0x0194</span>
      </div>

      <div
        className={`relative mt-9 grid items-center gap-8 ${
          page ? "lg:grid-cols-[auto_1fr] lg:gap-12" : "sm:grid-cols-[auto_1fr] sm:gap-7"
        }`}
      >
        <div className="relative w-fit shrink-0 select-none">
          <span
            aria-hidden
            className={`fb404-digits block leading-[0.78] [font-family:var(--font-pixel)] ${
              page ? "text-[74px] sm:text-[118px]" : "text-[52px]"
            }`}
          >
            404
          </span>
          <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="fb404-scan absolute inset-x-0 top-0 h-1/4" />
          </span>
        </div>

        <div className="min-w-0">
          <p className={`${MICRO} text-[#a3e635]`}>route gone</p>
          <h1
            className={`mt-2.5 font-bold leading-[1.1] text-white [font-family:var(--font-poppins)] ${
              page ? "text-2xl sm:text-[32px]" : "text-xl"
            }`}
          >
            {title}
          </h1>
          <p className={`${BODY} mt-3 max-w-[52ch] text-[#9db389]`}>{description}</p>
          {shownPath ? (
            <p className="mt-4 flex flex-wrap items-center gap-2 [font-family:var(--font-manrope)] text-[10px] uppercase tracking-[0.18em] text-[#5f7d47]">
              requested
              <span className="truncate rounded-[3px] border border-white/10 bg-black/40 px-2 py-1 normal-case tracking-normal text-zinc-300">
                {shownPath}
              </span>
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Link
              href={homeHref}
              className={`${BTN_BASE} ${BTN_SIZE.sm} ${BTN_VARIANT.primary}`}
            >
              <BlockBg tone="primary" />
              <House className="size-3.5" aria-hidden />
              {homeLabel}
              <Rivets />
            </Link>
            {exploreHref && exploreLabel ? (
              <Link
                href={exploreHref}
                className={`${BTN_BASE} ${BTN_SIZE.sm} ${BTN_VARIANT.outline} group/x`}
              >
                <Compass className="size-3.5" aria-hidden />
                {exploreLabel}
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-150 group-hover/x:-translate-y-0.5 group-hover/x:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      {page ? (
        <>
          <div className="relative mt-10 flex flex-wrap items-center gap-2 border-t border-white/10 pt-6">
            <span className="[font-family:var(--font-manrope)] text-[9px] uppercase tracking-[0.3em] text-[#5f7d47]">
              try
            </span>
            {FALLBACK_ROUTES.map((route) => (
              <Link
                key={route.href}
                href={route.href}
                className="rounded-[3px] border border-white/10 bg-white/[0.02] px-2.5 py-1 [font-family:var(--font-manrope)] text-[10px] uppercase tracking-[0.16em] text-zinc-400 fb-tap hover:border-[#4e8d1f]/60 hover:text-[#d9f29b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5fa526]"
              >
                {route.label}
              </Link>
            ))}
          </div>
          <div className="relative mt-6 flex items-center justify-between gap-3 [font-family:var(--font-manrope)] text-[9px] uppercase tracking-[0.3em] text-[#3f5730]">
            <span>no route matched — the trace ends here</span>
            <span aria-hidden className="fb404-blink text-[#a3e635]">
              ▌
            </span>
          </div>
        </>
      ) : null}
    </section>
  );
}
