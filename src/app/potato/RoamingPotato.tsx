"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Potato } from "@/components/site/Potato";
import s from "./potato.module.css";

const DIALOGS = [
  "Spud morning, Lasallian!",
  "No boxes can hold me!",
  "Have you seen Orbit Ace?",
  "100% organic 8-bit starch.",
  "Fries Fortress is recruiting!",
  "Did you check the 21st archives?",
  "Keep scrolling... or don't!",
  "Butter clouds taste like victory.",
  "Boil 'em, mash 'em, deploy 'em!",
  "Shhh... I'm the real EVP.",
  "404? Nah, I'm right here!",
  "Poke me again and I dash!",
] as const;

type Spot = { x: number; y: number; flip: boolean };

function randomSpot(prevX: number): Spot {
  const x = 10 + Math.random() * 72;
  const y = 16 + Math.random() * 62;
  return { x, y, flip: x < prevX };
}

export function RoamingPotato() {
  const [spot, setSpot] = useState<Spot>({ x: 76, y: 68, flip: false });
  const [lineIndex, setLineIndex] = useState(0);
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const xRef = useRef(76);
  const bubbleTimerRef = useRef<number | null>(null);

  const jump = useCallback((forceBubble: boolean) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      const next = randomSpot(xRef.current);
      xRef.current = next.x;
      setSpot(next);
    }
    if (forceBubble || Math.random() < 0.72) {
      setLineIndex((prev) => {
        let next = Math.floor(Math.random() * DIALOGS.length);
        if (next === prev) next = (next + 1) % DIALOGS.length;
        return next;
      });
      setBubbleOpen(true);
      if (bubbleTimerRef.current !== null) {
        window.clearTimeout(bubbleTimerRef.current);
      }
      bubbleTimerRef.current = window.setTimeout(() => {
        setBubbleOpen(false);
        bubbleTimerRef.current = null;
      }, 2600);
    }
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => jump(false), 3200);
    return () => {
      window.clearInterval(interval);
      if (bubbleTimerRef.current !== null) {
        window.clearTimeout(bubbleTimerRef.current);
      }
    };
  }, [jump]);

  return (
    <div
      className={s.roamer}
      style={{ left: `${spot.x}vw`, top: `${spot.y}vh` }}
    >
      {bubbleOpen && (
        <div className={s.bubble} role="status" aria-live="polite">
          {DIALOGS[lineIndex]}
        </div>
      )}
      <button
        type="button"
        className={s.roamerBtn}
        aria-label="Poke the roaming potato"
        onClick={() => jump(true)}
      >
        <span
          className={s.roamerSprite}
          style={{ transform: spot.flip ? "scaleX(-1)" : undefined }}
        >
          <Potato />
        </span>
      </button>
    </div>
  );
}
