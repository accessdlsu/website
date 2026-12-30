"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { Ace } from "@/components/site/Ace";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SecretCredit } from "@/components/site/SecretCredit";
import s from "./ShellExtras.module.css";

export function NavigationExperiment() {
  return (
    <Link className={s.experiment} href="/playground/navbar">
      <svg aria-hidden viewBox="0 0 36 24" width="54" height="36" shapeRendering="crispEdges">
        <path fill="#1c4835" d="M1 1h34v22H1z"/>
        <path fill="#aff28e" d="M1 1h34v3H1zM1 5h6v18H1z"/>
        <path fill="#ffd279" d="M10 7h13v4H10zm15 0h7v4h-7z"/>
        <path fill="#5a9980" d="M10 14h22v2H10zm0 4h15v2H10z"/>
      </svg>
      <span><strong>AppShell & navigation</strong>Top bar, sidebar and mobile navigation</span>
      <b>Open experiment</b>
    </Link>
  );
}

export function FooterSpecimen() {
  return <SecretCredit><SiteFooter /></SecretCredit>;
}

function ElasticScroll({ horizontal = false, label, children }: {
  horizontal?: boolean;
  label: string;
  children: ReactNode;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const start = useRef(0);
  const spring = useRef<Animation | null>(null);

  function bounce(delta: number) {
    const el = viewport.current;
    if (!el || !delta || spring.current?.playState === "running" ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const position = horizontal ? el.scrollLeft : el.scrollTop;
    const limit = horizontal ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
    if (limit <= 0 || (delta < 0 ? position > 1 : position < limit - 1)) return;
    const axis = horizontal ? "translateX" : "translateY";
    const amount = Math.sign(delta) * Math.min(24, 7 + Math.abs(delta) / 5);
    spring.current = el.animate([0, -amount, 0, -amount * .18, 0].map(distance => ({
      transform: `${axis}(${distance}px)`,
    })), { duration: 380, easing: "ease-out" });
  }

  function move(direction: number) {
    const el = viewport.current;
    if (!el) return;
    bounce(direction * 80);
    el.scrollBy({
      left: horizontal ? direction * 128 : 0,
      top: horizontal ? 0 : direction * 52,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <div className={s.lane} data-horizontal={horizontal}>
      <div className={s.controls}>
        <strong>{label}</strong>
        {[-1, 1].map(direction => (
          <button type="button" key={direction} onClick={() => move(direction)}
            aria-label={`${label}, scroll ${horizontal ? direction < 0 ? "left" : "right" : direction < 0 ? "up" : "down"}`}>
            <span aria-hidden />
          </button>
        ))}
      </div>
      <div className={s.bay}>
        <div className={s.viewport} role="region" aria-label={label} tabIndex={0} ref={viewport}
          onWheel={event => bounce(horizontal ? event.deltaX || (event.shiftKey ? event.deltaY : 0) : event.deltaY)}
          onTouchStart={event => { start.current = horizontal ? event.touches[0].clientX : event.touches[0].clientY; }}
          onTouchMove={event => {
            const next = horizontal ? event.touches[0].clientX : event.touches[0].clientY;
            bounce(start.current - next);
            start.current = next;
          }}
          onKeyDown={event => {
            if (event.key === (horizontal ? "ArrowLeft" : "ArrowUp")) bounce(-50);
            if (event.key === (horizontal ? "ArrowRight" : "ArrowDown")) bounce(50);
          }}>
          {children}
        </div>
      </div>
    </div>
  );
}

const roster = ["OG Ace", "Trivia Bytes", "CpE Ace", "Byte 2026", "Reviewer Ace", "Frost Mage", "Orbit Ace", "Magma Miner"];

export function ElasticScrollSpecimen() {
  return (
    <div className={s.tracks}>
      <ElasticScroll label="Course files">
        {["Logic gates", "Memory hierarchy", "Signal sampling", "CPU scheduling", "Digital filters", "Routing tables", "Circuit analysis"].map((topic, i) => (
          <div key={topic} className={s.file}><code>0{i + 1}</code>{topic}</div>
        ))}
      </ElasticScroll>
      <ElasticScroll label="Ace roster" horizontal>
        {roster.map((name, index) => (
          <div key={name} className={s.sprite}><Ace index={index} />{name}</div>
        ))}
      </ElasticScroll>
    </div>
  );
}
