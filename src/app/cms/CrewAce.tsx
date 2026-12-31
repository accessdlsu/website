"use client";

import { useState } from "react";
import { Ace, aceNames } from "@/components/site/Ace";
import s from "./Bridge.module.css";

const crew = [6, 0, 5, 7];

export function CrewAce() {
  const [slot, setSlot] = useState(0);
  const index = crew[slot];
  const label = aceNames[index] + " · Switch Ace";

  return (
    <button type="button" className={s.helmet} title={label} aria-label={label}
      onClick={() => setSlot(current => (current + 1) % crew.length)}>
      <svg aria-hidden viewBox="0 0 40 40" shapeRendering="crispEdges">
        <path fill="#748cab" d="M10 2h20v4h4v6h5v16h-5v6h-5v4H11v-4H6v-6H1V12h5V6h4z"/>
        <path fill="#fff1cc" d="M11 2h18v3h4v8h4v11h-4v6h-4v4H11v-4H7v-6H3V13h4V5h4z"/>
        <path fill="#092039" d="M11 7h18v3h3v15h-4v4H12v-4H8V10h3z"/>
        <svg x="10" y="8" width="20" height="20" viewBox="0 0 72 72"><Ace index={index} headOnly/></svg>
        <path fill="#a6efff" d="M11 10h5v2h-3v3h-2z"/>
        <path fill="#ef783b" d="M3 15h3v7H3zm31 0h3v7h-3zM14 32h12v3H14z"/>
      </svg>
    </button>
  );
}
