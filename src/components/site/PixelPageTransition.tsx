"use client";

import { useEffect, useState } from "react";
import s from "./PixelPageTransition.module.css";

const TRANSITIONS = ["curtains", "blinds", "wipe", "shutters", "blocks"] as const;
type TransitionId = (typeof TRANSITIONS)[number];

let hasMountedOnce = false;
let bag: TransitionId[] = [];
let lastVariant: TransitionId | null = null;

function refillBag() {
  const next = [...TRANSITIONS];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
  }
  if (lastVariant && next[next.length - 1] === lastVariant) {
    const swapIdx = Math.floor(Math.random() * (next.length - 1));
    const tmp = next[next.length - 1];
    next[next.length - 1] = next[swapIdx];
    next[swapIdx] = tmp;
  }
  bag = next;
}

function pickNextTransition(): TransitionId | null {
  if (!hasMountedOnce) {
    hasMountedOnce = true;
    return null;
  }
  if (bag.length === 0) {
    refillBag();
  }
  const next = bag.pop()!;
  lastVariant = next;
  return next;
}

export function PixelPageTransition() {
  const [variant] = useState<TransitionId | null>(() =>
    typeof window === "undefined" ? null : pickNextTransition()
  );
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!variant) return;
    const timer = window.setTimeout(() => setDone(true), 520);
    return () => window.clearTimeout(timer);
  }, [variant]);

  if (!variant || done) return null;

  return (
    <div className={s.overlay} data-variant={variant} aria-hidden="true">
      {variant === "curtains" && (
        <>
          <div className={s.curtainLeft} />
          <div className={s.curtainRight} />
          <div className={s.curtainValance} />
        </>
      )}

      {variant === "blinds" && (
        <div className={s.blinds}>
          {Array.from({ length: 8 }, (_, idx) => (
            <div
              key={idx}
              className={s.blind}
              style={{ animationDelay: `${idx * 22}ms` }}
            />
          ))}
        </div>
      )}

      {variant === "wipe" && <div className={s.wipe} />}

      {variant === "shutters" && (
        <>
          <div className={s.shutterTop} />
          <div className={s.shutterBottom} />
        </>
      )}

      {variant === "blocks" && (
        <div className={s.blocks}>
          {Array.from({ length: 24 }, (_, idx) => {
            const col = idx % 6;
            const row = Math.floor(idx / 6);
            return (
              <div
                key={idx}
                className={s.block}
                style={{ animationDelay: `${(col + row) * 28}ms` }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
