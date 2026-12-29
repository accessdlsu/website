// Keyframes for the feedback primitives. These live with the components on
// purpose: globals.css is for the site's existing classes, not for new
// primitives — a component that ships without its motion is a broken component.
//
// React 19 de-duplicates <style href precedence> into a single head element, so
// rendering <FeedbackStyles /> from every primitive costs one sheet.

export const feedbackCss = `
/* Toast — a fuse burns down in discrete cells while the message is up, then the
   panel is wiped out sideways. One small layer per toast: a stack of N costs N
   stepped transforms, never a layout pass. */
@keyframes fb-toast-in { from { clip-path: inset(0 0 100% 0); opacity: 0.6; } to { clip-path: inset(0 0 0 0); opacity: 1; } }
/* Backwards fill only: the wipe clip applies during entry, then releases. */
.fb-toast-in { animation: fb-toast-in 0.26s cubic-bezier(0.22, 1, 0.36, 1) backwards; }

@keyframes fb-toast-out { from { clip-path: inset(0 0 0 0); opacity: 1; } to { clip-path: inset(0 100% 0 0); opacity: 0.3; } }
.fb-toast-out { animation: fb-toast-out 0.2s cubic-bezier(0.4, 0, 1, 1) both; }

@keyframes fb-fuse { from { transform: scaleY(1); } to { transform: scaleY(0); } }
.fb-fuse { transform-origin: bottom center; animation: fb-fuse var(--fb-rail, 5000ms) steps(14, end) both; }
/* The mask sits on the static channel, not the draining bar, so the cells stay
   the same size while the fuse shortens. */
.fb-fuse-mask { -webkit-mask-image: repeating-linear-gradient(180deg, #000 0 3px, transparent 3px 5px); mask-image: repeating-linear-gradient(180deg, #000 0 3px, transparent 3px 5px); }
/* Tap feedback for small controls (dismiss, retry, bench triggers): a quick
   physical press — subtle with a mouse, stronger on touch — with no grey tap
   flash and no double-tap zoom delay. Colour/transform only, no layout. */
.fb-tap { -webkit-tap-highlight-color: transparent; touch-action: manipulation; transition: transform 0.12s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease; }
.fb-tap:active:not(:disabled) { transform: scale(0.96); }
@media (hover: none) { .fb-tap:active:not(:disabled) { transform: scale(0.9); } }
@media (prefers-reduced-motion: reduce) { .fb-tap { transition: none; } .fb-tap:active:not(:disabled) { transform: none; } }

@keyframes fb-toast-icon { from { transform: scale(1.45); opacity: 0; } to { transform: none; opacity: 1; } }
.fb-toast-icon { animation: fb-toast-icon 0.3s cubic-bezier(0.22, 1, 0.36, 1) both; }

/* InlineAlert — the wipe paints; the layout snaps once, after it. */
.fb-alert-rows { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 0s linear 0.32s; }
.fb-alert[data-open="false"] .fb-alert-rows { grid-template-rows: 0fr; }
.fb-alert[data-open="true"] .fb-alert-rows { transition: none; }
.fb-alert-body { clip-path: inset(0 0 0 0); transform: translateY(0); transition: clip-path 0.3s cubic-bezier(0.22, 1, 0.36, 1), transform 0.3s cubic-bezier(0.22, 1, 0.36, 1); }
.fb-alert[data-open="false"] .fb-alert-body { clip-path: inset(0 0 100% 0); transform: translateY(-3px); }
/* The alert's left column: the same cell mask as the toast fuse. */
.fb-alert-margin { -webkit-mask-image: repeating-linear-gradient(180deg, #000 0 3px, transparent 3px 5px); mask-image: repeating-linear-gradient(180deg, #000 0 3px, transparent 3px 5px); }


@keyframes fb-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
.fb-bob { animation: fb-bob 3.4s ease-in-out infinite; }

@keyframes fb-orbit { to { transform: rotate(360deg); } }
.fb-orbit { animation: fb-orbit 26s linear infinite; }

/* AuthLockNotice — a biometric sensor panel: the dot matrix runs one diagonal
   scan on mount and settles lit; the red LED keeps a hardware blink; hovering
   the sensor re-runs the scan from the opposite corner. */
@keyframes fb-gate-on { 0% { background: transparent; } 24% { background: #b6f06a; } 100% { background: #6fbc2b; } }
@keyframes fb-gate-on2 { 0% { background: transparent; } 24% { background: #b6f06a; } 100% { background: #6fbc2b; } }
@keyframes fb-gate-off { 0% { background: transparent; } 24% { background: rgba(111, 188, 43, 0.22); } 100% { background: transparent; } }
.fb-gate-dot { background: transparent; animation: fb-gate-off 0.62s steps(6, end) both; animation-delay: calc((var(--r) + var(--c)) * 19ms); }
.fb-gate-dot[data-on="1"] { animation-name: fb-gate-on; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16); }
.fb-gate-matrix:hover .fb-gate-dot { animation-name: fb-gate-off; }
.fb-gate-matrix:hover .fb-gate-dot[data-on="1"] { animation-name: fb-gate-on2; }
@keyframes fb-gate-cell-on { 0% { background: rgba(248, 113, 113, 0.9); } 45% { background: #ffe4e2; } 100% { background: #f87171; } }
@keyframes fb-gate-cell-off { 0% { background: rgba(248, 113, 113, 0.75); } 55% { background: rgba(248, 113, 113, 0.2); } 100% { background: rgba(255, 255, 255, 0.07); } }
.fb-gate-cell { background: rgba(255, 255, 255, 0.07); animation: fb-gate-cell-off 0.62s steps(4, end) both; animation-delay: calc(140ms + var(--i) * 34ms); }
.fb-gate-cell[data-on="1"] { animation-name: fb-gate-cell-on; }
@keyframes fb-gate-led { 0%, 64% { opacity: 1; } 65%, 100% { opacity: 0.15; } }
.fb-gate-led { animation: fb-gate-led 2.4s steps(1, end) infinite; box-shadow: 0 0 6px rgba(248, 113, 113, 0.9); }
@keyframes fb-gate-caret { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.fb-gate-caret { animation: fb-gate-caret 1s steps(1, end) 3 both; }


@keyframes fb-shimmer { from { background-position: 180% 0; } to { background-position: -80% 0; } }
.fb-shimmer { background-size: 200% 100%; animation: fb-shimmer 1.5s ease-in-out infinite; }

/* ProgressBar — a segmented LED bargraph: 32 discrete cells, one blinking head
   at the fill edge, and a stepped five-cell run when the total is unknown. */
@keyframes fb-blk-flicker { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
.fb-blk-cell { position: relative; flex: 1 1 0%; min-width: 2px; height: 14px; border-radius: 1px; background: rgba(255, 255, 255, 0.05); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.045); transition: background-color 0.16s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.16s cubic-bezier(0.4, 0, 0.2, 1); }
.fb-blk-on { background: #4e8d1f; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.09); }
.fb-blk-head { background: #5fa526; animation: fb-blk-flicker 1.2s steps(2, jump-none) infinite; }
@keyframes fb-blk-dot { 0%, 100% { opacity: 0.22; transform: translateY(1px); } 50% { opacity: 1; transform: translateY(-2px); } }
.fb-blk-dot { animation: fb-blk-dot 1.05s steps(2, jump-none) infinite; animation-delay: calc(var(--i) * 0.16s); }
@keyframes fb-blk-step { from { transform: translateX(-100%); } to { transform: translateX(calc(var(--cells) * 100% / 5 + 100%)); } }
.fb-blk-run { position: absolute; inset-block: 3px; left: 3px; display: flex; gap: 2px; width: calc((100% - 6px) / var(--cells) * 5 + 8px); animation: fb-blk-step 1.9s steps(30, jump-none) infinite; }
.fb-blk-run > span { flex: 1 1 0%; border-radius: 1px; background: #5fa526; }

@keyframes fb-bar { 0%, 100% { transform: scaleY(0.35); opacity: 0.5; } 50% { transform: scaleY(1); opacity: 1; } }
.fb-bar { transform-origin: center; animation: fb-bar 0.9s ease-in-out infinite; animation-delay: calc(var(--fb-i, 0) * 0.12s); }

/* ErrorState — the sign is losing signal: a wave of dropouts crosses the
   reader board glyph by glyph (the stagger is --i), each character dropping out
   and being re-seated, while the status LED keeps a hardware blink. Opacity and
   transform only, one long cycle: the loop is nearly free. */
@keyframes fb-err-char {
  0%, 56%, 100% { opacity: 1; transform: translateY(0); }
  60% { opacity: 0; transform: translateY(45%); }
  63% { opacity: 0; transform: translateY(45%); }
  67% { opacity: 1; transform: translateY(0); }
  69% { opacity: 0.35; }
  71% { opacity: 1; }
}
.fb-err-char { display: inline-block; animation: fb-err-char 6s cubic-bezier(0.4, 0, 0.2, 1) infinite; animation-delay: calc(var(--i) * 42ms); }

@keyframes fb-err-led { 0%, 46% { opacity: 1; } 47%, 100% { opacity: 0.16; } }
.fb-err-led { animation: fb-err-led 2.2s steps(1, end) infinite; }

/* The beam rides the same cycle as the dropout wave: idle most of the time,
   then one linear crossing while the glyphs dip. */
@keyframes fb-err-scan {
  0%, 54% { transform: translateX(0); opacity: 0; }
  55% { opacity: 1; }
  72% { opacity: 1; transform: translateX(100%); }
  73%, 100% { opacity: 0; transform: translateX(100%); }
}
.fb-err-scan-track { animation: fb-err-scan 6s linear infinite; }

/* One-shot strike when the board mounts: the display catches, drops, catches. */
@keyframes fb-err-strike { 0% { opacity: 0; } 14% { opacity: 0.85; } 22% { opacity: 0.15; } 34% { opacity: 1; } 42% { opacity: 0.45; } 52%, 100% { opacity: 1; } }
.fb-err-strike { animation: fb-err-strike 0.9s steps(1, end) both; }

@keyframes fb-scan { from { transform: translateY(-100%); } to { transform: translateY(400%); } }
.fb-scan { animation: fb-scan 2.6s cubic-bezier(0.4, 0, 0.2, 1) infinite; }



@media (prefers-reduced-motion: reduce) {
  .fb-toast-in, .fb-toast-out, .fb-toast-icon, .fb-fuse, .fb-bob, .fb-orbit, .fb-gate-dot,
  .fb404-digits, .fb404-scan, .fb404-blink, .fb-gate-led, .fb-gate-caret, .fb-shimmer, .fb-blk-head, .fb-blk-dot, .fb-blk-run, .fb-bar, .fb-scan,
  .fb-err-char, .fb-err-led, .fb-err-strike, .fb-err-scan-track { animation: none !important; }
  .fb-blk-run { display: none; }
  .fb-alert-rows, .fb-alert-body { transition: none; }
  
}


/* NotFound — a full-bleed route dead end: pixel 404 with a hard offset shadow,
   a scanline that keeps looking for the page, and a grid that never settles. */
.fb404-grid { background-image: linear-gradient(rgba(163, 230, 53, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(163, 230, 53, 0.06) 1px, transparent 1px); background-size: 44px 44px; -webkit-mask-image: radial-gradient(120% 90% at 50% 38%, #000 30%, transparent 76%); mask-image: radial-gradient(120% 90% at 50% 38%, #000 30%, transparent 76%); }
.fb404-vignette { background: radial-gradient(85% 65% at 50% 28%, rgba(78, 141, 31, 0.16), transparent 60%), radial-gradient(130% 110% at 50% 118%, rgba(0, 0, 0, 0.92), transparent 58%); }
.fb404-corner { position: absolute; width: 14px; height: 14px; border-color: rgba(163, 230, 53, 0.45); }
.fb404-digits { color: #4e8d1f; text-shadow: 6px 6px 0 #14200a, 0 0 42px rgba(78, 141, 31, 0.45); animation: fb404-breathe 7s steps(1, end) infinite; }
@keyframes fb404-breathe { 0%, 84%, 100% { opacity: 1; } 85% { opacity: 0.4; } 86% { opacity: 1; } 91% { opacity: 0.68; } 92% { opacity: 1; } }
@keyframes fb404-sweep { 0% { transform: translateY(-120%); } 100% { transform: translateY(520%); } }
.fb404-scan { background: linear-gradient(180deg, transparent, rgba(163, 230, 53, 0.22), transparent); animation: fb404-sweep 5.2s linear infinite; }
@keyframes fb404-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.fb404-blink { animation: fb404-blink 1.1s steps(1, end) infinite; }
`;

/** Ships the feedback keyframes with the components. */
export function FeedbackStyles() {
  return <style href="@/components/ui/feedback" precedence="default">{feedbackCss}</style>;
}
