// Implemented: ButtonPlate — the button system's own markup: a dotted plate
// behind a 6×2 grid of blocks and the outline's green focus/hover border. The
// playground mirrors ACCESS/ui's Button by
// hand (the repo does not depend on the package); this module is that mirror's
// single source so feedback components can render the same button instead of
// re-inventing one.
//
// Category: Actions (button)
// Priority: P0
// Purpose: Shared button markup for the playground bench and the feedback states.
// Props: BlockBg({ tone, overlay?, overlayActive?, fallOnHover? })
// Used by: /playground/migration, ui/feedback (AuthLockNotice)
// Origin: Extracted from MigrationShowcase

"use client";

export const BLOCK_STEP = 18;

export const BLOCK_TONES = {
  primary: {
    block: "bg-[#4e8d1f] shadow-[0_0_0_1.5px_#4e8d1f]",
    blockPressed:
      "group-aria-pressed:bg-[#3d7018] group-aria-pressed:shadow-[0_0_0_1.5px_#3d7018]",
    plate:
      "bg-[#1c2b10] [background-image:radial-gradient(rgba(163,230,53,0.24)_1px,transparent_1px)] [background-size:6px_6px]",
  },
  secondary: {
    block: "bg-zinc-800 shadow-[0_0_0_1.5px_#27272a]",
    blockPressed:
      "group-aria-pressed:bg-zinc-700 group-aria-pressed:shadow-[0_0_0_1.5px_#3f3f46]",
    plate:
      "bg-zinc-950 [background-image:radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:6px_6px]",
  },
  destructive: {
    block: "bg-[#b23a2e] shadow-[0_0_0_1.5px_#b23a2e]",
    blockPressed:
      "group-aria-pressed:bg-[#8f2d24] group-aria-pressed:shadow-[0_0_0_1.5px_#8f2d24]",
    plate:
      "bg-[#2b0f0c] [background-image:radial-gradient(rgba(224,108,96,0.28)_1px,transparent_1px)] [background-size:6px_6px]",
  },
} as const;

export function BlockBg({
  tone,
  overlay,
  overlayActive = false,
  fallOnHover = true,
}: {
  tone: keyof typeof BLOCK_TONES;
  overlay?: keyof typeof BLOCK_TONES;
  overlayActive?: boolean;
  fallOnHover?: boolean;
}) {
  const base = BLOCK_TONES[tone];
  return (
    <>
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 -z-10 rounded-[4px] ${base.plate}`}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 grid grid-cols-6 grid-rows-2 overflow-hidden rounded-[4px]"
      >
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            style={{ transitionDelay: `${i * BLOCK_STEP}ms` }}
            className={`block h-full w-full -m-px transition-opacity duration-300 ease-out ${
              fallOnHover
                ? "motion-safe:group-hover:opacity-0 motion-safe:group-active:opacity-100 motion-safe:group-active:duration-150"
                : ""
            } ${base.block} ${base.blockPressed}`}
          />
        ))}
      </span>
      {overlay ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 grid grid-cols-6 grid-rows-2 overflow-hidden rounded-[4px]"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              style={{
                transitionDelay: `${(overlayActive ? i : 11 - i) * BLOCK_STEP}ms`,
              }}
              className={`block h-full w-full -m-px transition-all duration-[320ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                overlayActive
                  ? "translate-y-0 opacity-100"
                  : "translate-y-full opacity-0"
              } ${BLOCK_TONES[overlay].block}`}
            />
          ))}
        </span>
      ) : null}
    </>
  );
}
export const BTN_BASE =
  "group isolate relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-[4px] border font-semibold uppercase tracking-[0.14em] [font-family:var(--font-poppins)] transition-[color,background-color,box-shadow,transform] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5fa526] motion-safe:active:translate-y-px motion-safe:active:scale-[0.97] [@media(hover:none)]:motion-safe:active:scale-[0.94] touch-manipulation [-webkit-tap-highlight-color:transparent] disabled:pointer-events-none disabled:translate-y-0 disabled:opacity-50 disabled:shadow-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";

export const BTN_VARIANT = {
  primary: "border-transparent text-white",
  secondary: "border-transparent text-zinc-100",
  outline:
    "border-white/20 bg-transparent text-zinc-100 hover:bg-white/10 active:bg-white/15 aria-pressed:border-[#5fa526]/70 aria-pressed:bg-[#4e8d1f]/12 aria-pressed:text-white",
  ghost:
    "border-transparent text-zinc-100 hover:bg-white/10 active:bg-white/15 aria-pressed:bg-[#4e8d1f]/12 aria-pressed:text-white",
  destructive: "border-transparent text-white",
} as const;

export const BTN_SIZE = {
  sm: "h-8 px-3 text-[10px]",
  default: "h-10 px-5 text-[11px]",
  lg: "h-11 px-6 text-xs",
} as const;

export function Rivets() {
  return null;
}
