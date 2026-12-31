"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import {
  Bell,
  BookOpen,
  ExternalLink,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  X,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { DatePicker, Select } from "@accessdlsu/ui";
import { Ace } from "@/components/site/Ace";
import s from "./Classroom.module.css";

type Topic = {
  id: number;
  author: string;
  body: string;
  created: number;
  mine: number;
  title: string;
  kind: "thread" | "room" | "session";
  starts: number;
  attendees: number;
  joined: number;
  discord: string | null;
};

type FilterMode = "all" | "joined" | "hosting";
type TimerMode = "focus" | "break";
type StickerId = "gold-star" | "bell-ringer" | "chalk-artist" | "focus-pro";

const STICKERS_KEY = "access-classroom-stickers";
const LEGACY_ACE_KEY = "access-classroom-ace-found";
const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

const CHALK_LESSONS = [
  {
    heading: "Logic Gates · A ∧ B",
    line1: "Y = (A · B)'   NAND",
    line2: "A ⊕ B = AB' + A'B",
    tag: "LBYCPD2",
  },
  {
    heading: "Big-O · O(n log n)",
    line1: "T(n) = 2T(n/2) + n",
    line2: "O(1) < O(log n) < O(n)",
    tag: "DSA",
  },
  {
    heading: "Hex & Binary · 0xFF",
    line1: "0xFF = 1111 1111₂",
    line2: "0x10 = 16₁₀  | 1 byte",
    tag: "ARCH",
  },
  {
    heading: "Ohm's Law · V = IR",
    line1: "P = V · I = I²R",
    line2: "R_eq(∥) = (R₁R₂)/(R₁+R₂)",
    tag: "CKTS",
  },
  {
    heading: "Pointers · *ptr",
    line1: "int x = 42, *p = &x;",
    line2: "*p == 42  |  p != NULL",
    tag: "LBYCPA1",
  },
] as const;

const FLASHCARDS = [
  {
    front: "De Morgan's Law",
    back: "(A · B)' = A' + B'  and  (A + B)' = A' · B'. Swap AND/OR and invert each input.",
  },
  {
    front: "2's Complement",
    back: "Invert all bits and add 1. Range for n bits: -2^(n-1) to 2^(n-1) - 1.",
  },
  {
    front: "Ohm's Law",
    back: "V = I × R. Power dissipated is P = V × I = I²R = V² / R.",
  },
  {
    front: "Master Theorem",
    back: "For T(n) = aT(n/b) + f(n), compare f(n) against n^(log_b a) across three cases.",
  },
  {
    front: "TCP 3-Way Handshake",
    back: "Client sends SYN → Server replies SYN-ACK → Client responds ACK.",
  },
  {
    front: "RISC vs. CISC",
    back: "RISC favors simple fixed-length load/store ops; CISC packs complex multi-cycle ops.",
  },
] as const;

const STICKER_META = {
  "gold-star": {
    label: "Gold Star", hint: "Look for a classmate hiding among the books.",
    art: <><path fill="#ffa43a" d="M9 1h2v3h2v3h6v3h-2v2h-3v3h2v4h-4v-2H8v2H4v-4h2v-3H3v-2H1V7h6V4h2z"/><path fill="#ffec73" d="M9 3h2v3h2v2h5v1h-3v2h-2v4h-2v-1H9v1H6v-4H4V9H2V8h5V6h2z"/><path d="M7 9h2v3H7zm5 0h2v3h-2z"/></>,
  },
  "bell-ringer": {
    label: "Bell Ringer", hint: "Ring the brass bell below the classroom clock.",
    art: <><path fill="#dd8435" d="M8 1h4v3h3v3h1v5h2v4H2v-4h2V7h1V4h3zM8 17h4v2H8z"/><path fill="#ffcf51" d="M8 4h4v2h2v6H5V7h1V5h2zM2 13h16v2H2z"/><path fill="#fff6bf" d="M7 6h3v2H8v3H6V8h1zM3 13h5v1H3z"/></>,
  },
  "chalk-artist": {
    label: "Chalk Artist", hint: "Tap the chalkboard to change the lesson.",
    art: <><path fill="#c58651" d="M1 2h18v15H1z"/><path fill="#12534d" d="M3 4h14v11H3z"/><path fill="#fffbda" d="M5 8h2V6h2v2h2v2H9V8H7v2H5zm0 4h6v1H5z"/><path fill="#ff9d97" d="M12 18v-4h2v-2h2v-2h2V8h2v5h-2v2h-2v2h-2v1z"/></>,
  },
  "focus-pro": {
    label: "Focus Pro", hint: "Finish a 25-minute focus round in Study tools.",
    art: <><path fill="#ff8478" d="M7 1h6v3H7zM5 5h10v2h2v2h1v6h-2v2h-2v2H6v-2H4v-2H2V9h1V7h2z"/><path fill="#fff5ce" d="M7 7h6v2h2v6h-2v2H7v-2H5V9h2z"/><path d="M9 8h2v4h3v2H9z"/></>,
  },
} satisfies Record<StickerId, { label: string; hint: string; art: React.ReactNode }>;

const CLASSROOM_CAST = {
  prof: {
    name: "Professor OG Ace",
    role: "Room 204 Instructor",
    line: "Click the chalkboard to switch CpE review notes, or ring the brass wall bell to start class!",
  },
  buddy: {
    name: "Reviewer Ace",
    role: "Study Buddy",
    line: "Flip the pocket flashcard in the spiral notebook if you want a quick formula refresher.",
  },
  peek: {
    name: "Cramming Ace",
    role: "Behind the Textbooks",
    line: "Shhh! You caught me cramming pointers behind the stack. Take this Gold Star sticker!",
  },
} as const;

function readStickers(): StickerId[] {
  try {
    const raw = localStorage.getItem(STICKERS_KEY);
    const list: StickerId[] = raw
      ? (JSON.parse(raw) as unknown[]).filter(
          (item): item is StickerId =>
            item === "gold-star" ||
            item === "bell-ringer" ||
            item === "chalk-artist" ||
            item === "focus-pro"
        )
      : [];
    if (localStorage.getItem(LEGACY_ACE_KEY) === "1" && !list.includes("gold-star")) {
      list.push("gold-star");
    }
    return [...new Set(list)];
  } catch {
    return [];
  }
}

function saveStickers(next: StickerId[]) {
  try {
    localStorage.setItem(STICKERS_KEY, JSON.stringify(next));
    if (next.includes("gold-star")) localStorage.setItem(LEGACY_ACE_KEY, "1");
  } catch {
    // Ignore storage restrictions
  }
}

const studyRanks = ["Freshman", "Honor Student", "Cum Laude", "Magna Cum Laude", "Summa Cum Laude"];

function formatLocalTime(seconds: number) {
  return new Date(seconds * 1000).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const sec = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

async function request<T>(url: string, data?: object) {
  const response = await fetch(
    url,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" }
  );
  const result = (await response.json()) as T & { error?: string };
  if (!response.ok) throw new Error(result.error || "Please sign in again.");
  return result;
}

function ChairRow({ count }: { count: number }) {
  const slots = Math.min(6, Math.max(count, 4));
  const filled = Math.min(count, 6);
  const extra = count > 6 ? count - 6 : 0;

  return (
    <div className={s.chairRow} aria-label={`${count} seats taken`}>
      {Array.from({ length: slots }, (_, i) => (
        <span key={i} className={s.chairSlot} data-taken={i < filled} aria-hidden>
          <svg width="16" height="16" viewBox="0 0 8 8" shapeRendering="crispEdges">
            <rect x="1" y="0" width="2" height="5" fill={i < filled ? "#211608" : "#6b756e"} />
            <rect x="1" y="4" width="6" height="2" fill={i < filled ? "#c9973b" : "#9ba39d"} />
            <rect x="1" y="6" width="1" height="2" fill={i < filled ? "#4d2e16" : "#6b756e"} />
            <rect x="6" y="6" width="1" height="2" fill={i < filled ? "#4d2e16" : "#6b756e"} />
          </svg>
        </span>
      ))}
      {extra > 0 && <span className={s.chairMore}>+{extra}</span>}
    </div>
  );
}

function centerChalkboard(node: HTMLDivElement | null) {
  if (node) node.scrollLeft = (node.scrollWidth - node.clientWidth) / 2;
}

function ClassroomScene({
  isNight,
  clockHour,
  clockMinute,
  lessonIdx,
  onCycleLesson,
  bellPulse,
  onRingBell,
  foundAce,
  onFindAce,
  activeCast,
  onSelectCast,
}: {
  isNight: boolean;
  clockHour: number;
  clockMinute: number;
  lessonIdx: number;
  onCycleLesson: () => void;
  bellPulse: boolean;
  onRingBell: () => void;
  foundAce: boolean;
  onFindAce: () => void;
  activeCast: keyof typeof CLASSROOM_CAST | null;
  onSelectCast: (id: keyof typeof CLASSROOM_CAST | null) => void;
}) {
  const lesson = CHALK_LESSONS[lessonIdx];
  const sky = isNight ? "#121a33" : "#6eb4e8";
  const skyBand = isNight ? "#1e2a4d" : "#a8d8f5";
  const hill = isNight ? "#182c24" : "#2f6e4c";
  const hourAngle = ((clockHour % 12) + clockMinute / 60) * 30;
  const minAngle = clockMinute * 6;
  const activeInfo = activeCast ? CLASSROOM_CAST[activeCast] : null;

  return (
    <div className={s.sceneWrap}>
      <div className={s.panorama} ref={centerChalkboard}>
      <svg
        className={s.sceneSvg}
        viewBox="0 0 960 280"
        shapeRendering="crispEdges"
        role="group"
        aria-label="Interactive Room 204 classroom with tall day/night windows, clickable chalkboard cycling CpE lessons, clickable brass school bell, gliding paper airplane, and Ace characters"
      >
        {/* Plaster wall, crown molding, and wainscoting */}
        <rect x="0" y="0" width="960" height="218" fill="#e6dcc4" />
        <rect x="0" y="0" width="960" height="16" fill="#c9b690" />
        <rect x="0" y="16" width="960" height="4" fill="#8f7c5c" />
        <rect x="0" y="166" width="960" height="5" fill="#7d4e29" />
        <rect x="0" y="171" width="960" height="47" fill="#c7b38b" />
        {Array.from({ length: 24 }, (_, i) => (
          <rect key={i} x={i * 40} y="171" width="2" height="47" fill="#b39e77" />
        ))}

        {/* Stepped walnut architecture, mint wall insets, and afternoon glow */}
        <rect x="0" y="24" width="960" height="4" fill="#b18858" />
        <rect x="0" y="28" width="960" height="3" fill="#f1d59a" opacity=".7" />
        {[226, 712].map((x) => (
          <g key={x}>
            <rect x={x} y="28" width="10" height="138" fill="#a87544" />
            <rect x={x + 3} y="32" width="3" height="132" fill="#f0ca7c" />
            <rect x={x + 7} y="36" width="2" height="126" fill="#6a4024" />
          </g>
        ))}
        <rect x="232" y="48" width="3" height="102" fill="#9cc7ae" opacity=".48" />
        <rect x="718" y="48" width="3" height="102" fill="#9cc7ae" opacity=".48" />
        <g opacity={isNight ? "0.05" : "0.14"}>
          <polygon points="232,31 708,31 624,166 302,166" fill="#ffd36e" />
          <rect x="240" y="32" width="460" height="3" fill="#fff1b8" />
        </g>
        <g>
          <rect x="220" y="137" width="28" height="8" fill="#4d2e16" />
          <rect x="224" y="145" width="20" height="8" fill="#7d4e29" />
          <rect x="232" y="122" width="4" height="17" fill="#3a7a58" />
          <rect x="226" y="116" width="15" height="7" fill="#9fd0b3" />
          <rect x="230" y="111" width="9" height="6" fill="#6da98b" />
        </g>
        <g>
          <rect x="828" y="30" width="96" height="4" fill="#6a4024" />
          <rect x="836" y="34" width="4" height="8" fill="#f5d88e" />
          <rect x="852" y="34" width="4" height="8" fill="#9cc7ae" />
          <rect x="868" y="34" width="4" height="8" fill="#f5d88e" />
          <rect x="884" y="34" width="4" height="8" fill="#9cc7ae" />
          <rect x="900" y="34" width="4" height="8" fill="#f5d88e" />
        </g>

        {/* Overhead fluorescent classroom fixtures */}
        {[170, 680].map((lx) => (
          <g key={lx}>
            <rect x={lx - 12} y="26" width="144" height="3" fill={isNight ? "#5b6476" : "#d4a85a"} opacity=".65" />
            <rect x={lx + 10} y="27" width="100" height="2" fill={isNight ? "#9aa7c4" : "#fff0ad"} opacity=".8" />
            <rect x={lx - 4} y="20" width="128" height="6" fill="#6b6355" />
            <rect x={lx} y="21" width="120" height="4" fill="#fff9d6" />
          </g>
        ))}

        {/* Warm wooden floorboards */}
        <rect x="0" y="218" width="960" height="62" fill="#8a5a34" />
        <rect x="0" y="218" width="960" height="5" fill="#5e3a1e" />
        <rect x="0" y="236" width="960" height="2" fill="#734826" />
        <rect x="0" y="256" width="960" height="2" fill="#734826" />
        {[80, 210, 340, 470, 600, 730, 860].map((x) => (
          <rect key={x} x={x} y="223" width="2" height="13" fill="#734826" />
        ))}
        {[130, 270, 410, 550, 690, 820].map((x) => (
          <rect key={x} x={x} y="238" width="2" height="18" fill="#734826" />
        ))}
        <g opacity=".28">
          <rect x="42" y="248" width="174" height="7" fill="#3f281b" />
          <rect x="54" y="255" width="150" height="3" fill="#c58a4e" />
          <rect x="680" y="248" width="188" height="7" fill="#3f281b" />
          <rect x="694" y="255" width="160" height="3" fill="#c58a4e" />
          <rect x="334" y="244" width="184" height="6" fill="#3f281b" />
        </g>
        <g>
          <rect x="300" y="247" width="286" height="4" fill="#5b3421" />
          <rect x="310" y="251" width="266" height="12" fill="#78a98e" />
          <rect x="322" y="254" width="242" height="6" fill="#9dceb0" />
          <rect x="300" y="263" width="286" height="4" fill="#5b3421" />
          <rect x="328" y="251" width="6" height="12" fill="#f1c86e" />
          <rect x="552" y="251" width="6" height="12" fill="#f1c86e" />
        </g>

        {/* Window light shaft */}
        <polygon
          points="42,150 202,150 320,280 20,280"
          fill={isNight ? "#8aa8ff" : "#fff1b8"}
          opacity={isNight ? "0.10" : "0.22"}
        />

        {/* Tall Classroom Window */}
        <g>
          <rect x="34" y="34" width="176" height="118" fill="#4d2e16" />
          <rect x="42" y="42" width="160" height="102" fill={sky} />
          <rect x="42" y="96" width="160" height="32" fill={skyBand} />
          {isNight ? (
            <g>
              <rect x="158" y="54" width="18" height="18" fill="#fff3c4" />
              <rect x="164" y="52" width="12" height="12" fill={sky} />
              <g className={s.twinkle}>
                <rect x="58" y="52" width="4" height="4" fill="#fff8d6" />
                <rect x="92" y="64" width="3" height="3" fill="#cfe2ff" />
                <rect x="128" y="50" width="3" height="3" fill="#fff8d6" />
                <rect x="74" y="80" width="3" height="3" fill="#cfe2ff" />
              </g>
            </g>
          ) : (
            <g>
              <rect x="154" y="52" width="22" height="22" fill="#ffe16b" />
              <g className={s.windowClouds}>
                <rect x="54" y="58" width="34" height="8" fill="#ffffff" opacity=".88" />
                <rect x="62" y="52" width="18" height="6" fill="#ffffff" opacity=".88" />
                <rect x="108" y="72" width="28" height="7" fill="#ffffff" opacity=".76" />
              </g>
            </g>
          )}
          <rect x="42" y="120" width="160" height="24" fill={hill} />
          <rect x="60" y="108" width="22" height="14" fill={hill} />
          <rect x="134" y="110" width="28" height="12" fill={hill} />
          <rect x="119" y="42" width="6" height="102" fill="#4d2e16" />
          <rect x="42" y="92" width="160" height="5" fill="#4d2e16" />
          <rect x="26" y="150" width="192" height="8" fill="#7d4e29" />
        </g>

        {/* Animated Paper Airplane gliding across the room */}
        <g transform="translate(0 78)">
          <g className={s.paperPlane}>
            <polygon points="0,8 28,2 10,12" fill="#ffffff" />
            <polygon points="10,12 28,2 16,17" fill="#d9d2c3" />
          </g>
        </g>

        {/* Interactive Clickable Green-Slate Chalkboard */}
        <g
          className={s.interactiveHotspot}
          role="button"
          tabIndex={0}
          aria-label={`Chalkboard showing ${lesson.heading}. Click to cycle CpE review notes.`}
          onClick={onCycleLesson}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onCycleLesson();
            }
          }}
        >
          <rect x="256" y="34" width="444" height="136" fill="#4d2e16" />
          <rect x="264" y="42" width="428" height="120" fill="#7d4e29" />
          <rect x="272" y="50" width="412" height="104" fill="#1c3d30" />
          <rect x="276" y="54" width="404" height="4" fill="#35634d" />
          <rect x="276" y="148" width="404" height="4" fill="#10241c" />
          <rect x="276" y="58" width="4" height="90" fill="#4c8061" />
          <rect x="676" y="58" width="4" height="90" fill="#10241c" />
          <rect x="292" y="60" width="140" height="32" fill="#ffffff" opacity=".04" />
          <rect x="490" y="96" width="160" height="36" fill="#ffffff" opacity=".04" />
          <g fill="#8fc5a4" opacity=".6">
            <rect x="538" y="112" width="4" height="4" />
            <rect x="548" y="112" width="12" height="4" />
            <rect x="558" y="122" width="4" height="4" />
            <rect x="568" y="122" width="12" height="4" />
            <rect x="578" y="132" width="4" height="4" />
          </g>
          <g fill="#f5d88e" opacity=".72">
            <rect x="286" y="142" width="4" height="4" />
            <rect x="290" y="138" width="4" height="4" />
            <rect x="294" y="142" width="4" height="4" />
          </g>

          {/* Lesson Header & Formulas */}
          <text x="294" y="76" fill="#f7f4e8" fontFamily="monospace" fontSize="16" fontWeight="700">
            {lesson.heading}
          </text>
          <rect x="294" y="83" width="236" height="2" fill="#f5d88e" />
          <text x="294" y="108" fill="#d9eadf" fontFamily="monospace" fontSize="14">
            {lesson.line1}
          </text>
          <text x="294" y="130" fill="#b7e4c7" fontFamily="monospace" fontSize="13">
            {lesson.line2}
          </text>

          {/* Interactive chalk badge hint */}
          <rect x="576" y="62" width="90" height="22" fill="#10241c" stroke="#f5d88e" strokeWidth="2" />
          <text x="621" y="77" textAnchor="middle" fill="#f5d88e" fontFamily="monospace" fontSize="11" fontWeight="700">
            {lesson.tag} ▸
          </text>
          <text x="666" y="142" textAnchor="end" fill="#9bc7ae" fontFamily="monospace" fontSize="10">
            CLICK BOARD {lessonIdx + 1}/{CHALK_LESSONS.length}
          </text>

          {/* Physical chalk tray */}
          <rect x="250" y="166" width="456" height="10" fill="#69401e" />
          <rect x="284" y="162" width="20" height="4" fill="#f7f4e8" />
          <rect x="312" y="162" width="16" height="4" fill="#f5d88e" />
          <rect x="614" y="158" width="32" height="8" fill="#2f2a27" />
          <rect x="614" y="155" width="32" height="4" fill="#a87544" />
        </g>

        {/* Right Wall: Analog Clock, Interactive Brass School Bell & Bulletin Board */}
        <g>
          {/* Analog Wall Clock */}
          <circle cx="774" cy="64" r="24" fill="#4d2e16" />
          <circle cx="774" cy="64" r="20" fill="#fffaf0" />
          <rect x="772.5" y="47" width="3" height="4" fill="#222" />
          <rect x="772.5" y="77" width="3" height="4" fill="#222" />
          <rect x="757" y="62.5" width="4" height="3" fill="#222" />
          <rect x="787" y="62.5" width="4" height="3" fill="#222" />
          <g transform={`translate(774 64) rotate(${hourAngle})`}>
            <rect x="-2" y="-11" width="4" height="12" fill="#211608" />
          </g>
          <g transform={`translate(774 64) rotate(${minAngle})`}>
            <rect x="-1.5" y="-15" width="3" height="16" fill="#7a1f2b" />
          </g>
          <rect x="772" y="62" width="4" height="4" fill="#c9973b" />

          {/* Interactive Clickable Brass School Bell */}
          <g
            className={s.interactiveHotspot}
            role="button"
            tabIndex={0}
            aria-label="Ring the Room 204 brass school bell"
            onClick={onRingBell}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onRingBell();
              }
            }}
          >
            <rect x="748" y="96" width="52" height="52" fill="transparent" />
            <rect x="758" y="106" width="32" height="32" fill="#4d2e16" />
            <g transform="translate(774 122)">
              <g className={bellPulse ? s.bellSwing : undefined}>
                <circle cx="0" cy="0" r="11" fill="#c9973b" />
                <circle cx="0" cy="0" r="8" fill="#f5d88e" />
                <rect x="-2" y="-2" width="4" height="4" fill="#4d2e16" />
              </g>
            </g>
            {bellPulse && (
              <g stroke="#f5c956" strokeWidth="2.5" fill="none">
                <circle cx="774" cy="122" r="19" />
                <circle cx="774" cy="122" r="27" opacity=".6" />
              </g>
            )}
            <text x="774" y="152" textAnchor="middle" fill="#4d2e16" fontFamily="monospace" fontSize="9" fontWeight="700">
              {bellPulse ? "RING!" : "BELL"}
            </text>
          </g>

          {/* Cork Bulletin Board */}
          <a href="#sessions" aria-label="Go to study sessions" className={s.cork}>
          <title>Study sessions</title>
          <rect x="828" y="42" width="96" height="96" fill="#4d2e16" />
          <rect x="834" y="48" width="84" height="84" fill="#b37c46" />
          <rect x="844" y="56" width="30" height="36" fill="#f7f4e8" />
          <rect x="857" y="53" width="5" height="5" fill="#d94848" />
          <rect x="880" y="60" width="28" height="30" fill="#ffe999" />
          <rect x="850" y="98" width="52" height="26" fill="#c9ecd8" />
          <rect x="873" y="95" width="5" height="5" fill="#3a7ab8" />
          <rect x="836" y="115" width="80" height="18" fill="#122f31" />
          <text x="876" y="128" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="900" fill="#ffe192">SESSIONS ↓</text>
          </a>
        </g>

        {/* Professor OG Ace at Teacher Lectern (nested <g> for safe animation) */}
        <g
          className={s.interactiveHotspot}
          role="button"
          tabIndex={0}
          aria-label="Professor OG Ace — Room 204 Instructor"
          onPointerEnter={e => e.pointerType === "mouse" && onSelectCast("prof")}
          onMouseLeave={() => onSelectCast(null)}
          onFocus={e => e.currentTarget.matches(":focus-visible") && onSelectCast("prof")}
          onBlur={e => { if (!e.currentTarget.closest("header")?.contains(e.relatedTarget)) onSelectCast(null); }}
          onClick={() => onSelectCast("prof")}
          onKeyDown={e => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelectCast("prof");
            }
          }}
        >
          <g transform="translate(362 142)">
            <g className={s.profIdle}>
              <g transform="scale(0.95)">
                <Ace index={0} />
              </g>
            </g>
          </g>
        </g>
        <rect x="424" y="182" width="42" height="3" fill="#e5b961" transform="rotate(-30 424 182)" />

        {/* Wooden Teacher Lectern */}
        <g>
          <rect x="434" y="176" width="66" height="7" fill="#9c663a" />
          <rect x="430" y="170" width="74" height="7" fill="#4d2e16" />
          <rect x="444" y="183" width="46" height="56" fill="#7d4e29" />
          <rect x="450" y="189" width="34" height="44" fill="#633c1e" />
          <rect x="434" y="239" width="66" height="7" fill="#4d2e16" />
          {/* Ceramic mug */}
          <rect x="480" y="159" width="10" height="11" fill="#f7f4e8" />
          <rect x="490" y="162" width="3" height="5" fill="#f7f4e8" />
          <rect x="482" y="161" width="6" height="2" fill="#4d2e16" />
        </g>

        {/* Left Student Desk + Study Buddy Ace */}
        <g
          className={s.interactiveHotspot}
          role="button"
          tabIndex={0}
          aria-label="Reviewer Ace — Study Buddy"
          onPointerEnter={e => e.pointerType === "mouse" && onSelectCast("buddy")}
          onMouseLeave={() => onSelectCast(null)}
          onFocus={e => e.currentTarget.matches(":focus-visible") && onSelectCast("buddy")}
          onBlur={e => { if (!e.currentTarget.closest("header")?.contains(e.relatedTarget)) onSelectCast(null); }}
          onClick={() => onSelectCast("buddy")}
          onKeyDown={e => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelectCast("buddy");
            }
          }}
        >
          <g transform="translate(88 158)">
            <g className={s.buddyBob}>
              <g transform="scale(0.76)">
                <Ace index={4} />
              </g>
            </g>
          </g>
        </g>
        <g>
          <rect x="64" y="206" width="118" height="8" fill="#a87544" />
          <rect x="60" y="203" width="126" height="4" fill="#4d2e16" />
          <rect x="74" y="214" width="8" height="42" fill="#5e3a1e" />
          <rect x="164" y="214" width="8" height="42" fill="#5e3a1e" />
          <rect x="116" y="196" width="34" height="7" fill="#f7f4e8" />
          <rect x="132" y="196" width="2" height="7" fill="#7a9eb8" />
        </g>

        {/* Right Student Desk + Hidden Peeking Ace behind thick textbook stack */}
        <g
          className={s.interactiveHotspot}
          role="button"
          tabIndex={0}
          aria-label={foundAce ? "Cramming Ace spotted! Gold Star sticker earned." : "Spot Ace peeking behind the textbooks"}
          onMouseEnter={() => foundAce && onSelectCast("peek")}
          onMouseLeave={() => onSelectCast(null)}
          onClick={() => {
            onFindAce();
            onSelectCast("peek");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onFindAce();
              onSelectCast("peek");
            }
          }}
        >
          <g transform="translate(744 154)">
            <g className={foundAce ? s.aceProud : s.acePeek}>
              <g transform="scale(0.74)">
                <Ace index={0} />
              </g>
            </g>
          </g>

          <rect x="698" y="206" width="142" height="8" fill="#a87544" />
          <rect x="694" y="203" width="150" height="4" fill="#4d2e16" />
          <rect x="710" y="214" width="8" height="42" fill="#5e3a1e" />
          <rect x="820" y="214" width="8" height="42" fill="#5e3a1e" />

          {/* Stacked textbooks hiding Ace */}
          <rect x="738" y="193" width="66" height="11" fill="#1c4a38" />
          <rect x="742" y="196" width="58" height="5" fill="#e6f2ec" />
          <rect x="744" y="182" width="56" height="11" fill="#7a1f2b" />
          <rect x="748" y="185" width="48" height="5" fill="#f7e9ec" />
          <rect x="750" y="172" width="48" height="10" fill="#2e4f78" />
          <rect x="754" y="175" width="40" height="4" fill="#e3edf7" />

          {foundAce && <rect x="802" y="150" width="8" height="8" fill="#f5c956" />}
        </g>
      </svg>

      </div>
      <span className={s.panHint}>← Swipe to explore Room 204 →</span>
      {activeInfo && (
        <div className={s.dialogueBox} role="status" translate="no">
          <button type="button" aria-label="Close message" onClick={() => onSelectCast(null)}><X size={18}/></button>
          <div className={s.dialogueHead}>
            <strong>{activeInfo.name}</strong>
            <span>{activeInfo.role}</span>
          </div>
          <p>“{activeInfo.line}”</p>
        </div>
      )}
    </div>
  );
}

function clockOptions(count: number, first: number) {
  return Array.from({ length: count }, (_, i) => {
    const value = String(i + first).padStart(2, "0");
    return { value, label: value };
  });
}

const hours = clockOptions(12, 1);
const minutes = clockOptions(60, 0);
const periods = ["AM", "PM"].map(value => ({ value, label: value }));

function sessionTime(day: Date, hour: string, minute: string, period: string) {
  const start = new Date(day);
  start.setHours(Number(hour) % 12 + (period === "PM" ? 12 : 0), Number(minute), 0, 0);
  return start.getTime() / 1000;
}

export default function Classroom({ signedIn, officer }: { signedIn: boolean; officer: boolean }) {
  const url = "/api/academics/mentorship";
  const [rows, setRows] = useState<Topic[]>();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [day, setDay] = useState<Date | null>(null);
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("00");
  const [period, setPeriod] = useState("AM");
  const [showTimeError, setShowTimeError] = useState(false);
  function showForm() {
    if (!formOpen) {
      setDay(null);
      setHour("");
      setMinute("00");
      setPeriod("AM");
      setShowTimeError(false);
    }
    setFormOpen(true);
    requestAnimationFrame(() => document.getElementById("lesson-plan")?.focus());
  }
  const [filter, setFilter] = useState<FilterMode>("all");
  const [sort, setSort] = useState("time");
  const [query, setQuery] = useState("");

  // Living classroom interactive state
  const [isNight, setIsNight] = useState(false);
  const [clockHour, setClockHour] = useState(14);
  const [clockMinute, setClockMinute] = useState(15);
  const [lessonIdx, setLessonIdx] = useState(0);
  const [bellPulse, setBellPulse] = useState(false);
  const [activeCast, setActiveCast] = useState<keyof typeof CLASSROOM_CAST | null>(null);
  const [stickers, setStickers] = useState<StickerId[]>([]);
  const [toast, setToast] = useState("");

  // Study Hall Pomodoro Desk Timer (local-only, zero DB writes)
  const [timerMode, setTimerMode] = useState<TimerMode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [timerRunning, setTimerRunning] = useState(false);
  const [bellRang, setBellRang] = useState(false);
  const [completedRounds, setCompletedRounds] = useState(0);

  // Quick CpE Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  function notify(text: string) {
    setToast(text);
    window.setTimeout(() => setToast((cur) => (cur === text ? "" : cur)), 4200);
  }

  function unlockSticker(id: StickerId, msg: string) {
    setStickers((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      saveStickers(next);
      notify(msg);
      return next;
    });
  }

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const now = new Date();
      const h = now.getHours();
      setIsNight(h < 6 || h >= 18);
      setClockHour(h);
      setClockMinute(now.getMinutes());
      setStickers(readStickers());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, secondsLeft]);

  useEffect(() => {
    if (!timerRunning || secondsLeft > 0) return;
    const id = requestAnimationFrame(() => {
      setTimerRunning(false);
      setBellRang(true);
      if (timerMode === "focus") {
        setCompletedRounds((r) => r + 1);
        setStickers((prev) => {
          if (prev.includes("focus-pro")) return prev;
          const next = [...prev, "focus-pro" as const];
          saveStickers(next);
          return next;
        });
        setToast("DING! Focus round complete — Focus Pro sticker unlocked!");
      }
    });
    return () => cancelAnimationFrame(id);
  }, [timerRunning, secondsLeft, timerMode]);

  useEffect(() => {
    if (!signedIn) return;
    let stopped = false;
    let timer: number;
    async function refresh() {
      try {
        const result = await request<Topic[]>(url);
        if (!stopped) {
          setRows(result);
          setError("");
        }
      } catch {
        if (!stopped) {
          setRows(undefined);
          setError("Unable to refresh the board. Check your connection and DLSU sign-in.");
        }
      }
      if (!stopped) timer = window.setTimeout(refresh, 20000);
    }
    void refresh();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [signedIn, revision]);

  function handleCycleLesson() {
    setLessonIdx((prev) => (prev + 1) % CHALK_LESSONS.length);
    if (!stickers.includes("chalk-artist")) {
      unlockSticker("chalk-artist", "Sticker earned! Chalk Artist unlocked by flipping the chalkboard.");
    }
  }

  function handleRingBell() {
    setBellPulse(true);
    window.setTimeout(() => setBellPulse(false), 1200);
    if (!stickers.includes("bell-ringer")) {
      unlockSticker("bell-ringer", "Sticker earned! Bell Ringer unlocked in Room 204.");
    }
  }

  function handleFindAce() {
    if (!stickers.includes("gold-star")) {
      unlockSticker("gold-star", "Gold Star earned! You spotted Ace cramming behind the textbooks.");
    } else {
      notify("Ace waves back from behind the textbook stack!");
    }
  }

  function switchTimerMode(next: TimerMode) {
    setTimerRunning(false);
    setBellRang(false);
    setTimerMode(next);
    setSecondsLeft(next === "focus" ? FOCUS_SECONDS : BREAK_SECONDS);
  }

  function resetTimer() {
    setTimerRunning(false);
    setBellRang(false);
    setSecondsLeft(timerMode === "focus" ? FOCUS_SECONDS : BREAK_SECONDS);
  }

  async function send(data: Record<string, unknown>, form?: HTMLFormElement) {
    setBusy(true);
    setMessage("");
    try {
      await request<{ id: number }>(url, data);
      form?.reset();
      if (data.action === "create") {
        setFormOpen(false);
      }
      setRevision((value) => value + 1);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unable to save. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const sessions = (rows ?? []).filter((topic) => topic.kind === "session");
  const hostingCount = sessions.filter((topic) => Boolean(topic.mine)).length;
  const joinedCount = sessions.filter((topic) => Boolean(topic.joined)).length;

  const q = query.trim().toLowerCase();
  const visible = sessions.filter((topic) => {
    if (filter === "hosting" && !topic.mine) return false;
    if (filter === "joined" && !topic.joined) return false;
    if (
      q &&
      !topic.title.toLowerCase().includes(q) &&
      !topic.author.toLowerCase().includes(q) &&
      !topic.body.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  visible.sort((a, b) => {
    if (sort === "subject") return a.title.localeCompare(b.title);
    if (sort === "attendance") return b.attendees - a.attendees || a.starts - b.starts;
    return a.starts - b.starts;
  });

  const foundAce = stickers.includes("gold-star");
  const activeCard = FLASHCARDS[cardIdx];

  return (
    <main className={s.page}>
      {/* Full-Bleed Living Room 204 Classroom Hero */}
      <header className={s.heroBand}>
        <div className={s.rafters}>
          <h1><span>204</span>Study Hall</h1>
        </div>
        <ClassroomScene
          isNight={isNight}
          clockHour={clockHour}
          clockMinute={clockMinute}
          lessonIdx={lessonIdx}
          onCycleLesson={handleCycleLesson}
          bellPulse={bellPulse}
          onRingBell={handleRingBell}
          foundAce={foundAce}
          onFindAce={handleFindAce}
          activeCast={activeCast}
          onSelectCast={setActiveCast}
        />

        {/* Physical Chalk Tray */}
        <div className={s.chalkTray} aria-hidden>
          <i className={s.chalkWhite} />
          <i className={s.chalkYellow} />
          <i className={s.chalkPink} />
          <span className={s.eraser} />
        </div>
      </header>

      {/* Compact Honor Roll / Study Stickers Bar */}
      <section className={s.honorBar} aria-label="Honor Roll progress">
        <div className={s.honorInner}>
          <div className={s.rankBlock} role="status">
            <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden>
              <path fill="#101426" d="M2 8h5V6h5V4h8v2h5v2h5v6h-2v9h-5v-3h-2v9h-5v-3h-2v3H9V18H6v-4H2z"/>
              <path fill="#36af92" d="M10 16h10v12l-5-5-5 5z"/>
              <path fill="#c58039" d="M4 10h24v3h-4v4h-4v3h-8v-3H8v-4H4z"/>
              <path fill="#ffcf59" d="M4 9h5V7h4V6h6v1h4v2h5v2h-5v2h-4v2h-6v-2H9v-2H4zM26 12h1v7h1v3h-3v-3h1z"/>
              <path fill="#fff6bd" d="M10 8h5V7h3v2h-5v1h-3zM12 17h8v2h-8z"/>
            </svg>
            <div>
              <span className={s.rankEyebrow}>Study rank · {stickers.length}/{studyRanks.length - 1} stickers</span>
              <strong>{studyRanks[stickers.length]}</strong>
              <small>{studyRanks[stickers.length + 1] ? `Next: ${studyRanks[stickers.length + 1]}` : "All stickers earned!"}</small>
            </div>
          </div>
          <div className={s.stickerTrack} role="group" aria-label="Study stickers and hints">
            {(Object.keys(STICKER_META) as StickerId[]).map((id) => {
              const earned = stickers.includes(id);
              const { label, art, hint } = STICKER_META[id];
              return (
                <button key={id} type="button" className={s.stickerChip} data-earned={earned}
                  aria-label={earned ? label + " earned" : label + " locked. Show hint"}
                  onClick={() => notify(earned ? label + " earned! " + hint : hint)}>
                  <svg viewBox="0 0 20 20" aria-hidden shapeRendering="crispEdges">{art}</svg>
                  {label}
                </button>
              );
            })}
          </div>
          <a className={s.jump} href="#study-tools">
            <svg viewBox="0 0 28 20" aria-hidden shapeRendering="crispEdges">
              <path fill="#272037" d="M0 3h28v16H0z"/>
              <path fill="#c69257" d="M2 2h10v2h4V2h10v15H2z"/>
              <path fill="#fff4cc" d="M2 1h9v1h2v14h-2v-2H2zm24 0h-9v1h-2v14h2v-2h9z"/>
              <path fill="#927050" d="M4 5h7v1H4zm0 3h5v1H4zm13-3h7v1h-7zm0 3h6v1h-6z"/>
              <path fill="#de5354" d="M19 11h4v8l-2-2-2 2z"/>
            </svg>
            Study tools
          </a>
        </div>
      </section>

      <div className={s.wrap}>
        {toast && (
          <div className={s.aceToast} role="status">
            <Star size={16} aria-hidden />
            <span>{toast}</span>
          </div>
        )}

        {/* Collapsible Ruled Lesson Plan Form (signed in only) */}
        {signedIn && formOpen && (
          <section id="lesson-plan" tabIndex={-1} className={s.lessonSheet} aria-label="Post a new study session">
            <h2>Lesson Plan · New Session</h2>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                if (!day || !hour) {
                  setShowTimeError(true);
                  form.querySelector<HTMLButtonElement>(day ? '[role="combobox"]' : '[aria-haspopup="dialog"]')?.focus();
                  return;
                }
                const data = Object.fromEntries(new FormData(form));
                void send(
                  {
                    ...data,
                    action: "create",
                    kind: "session",
                    starts: sessionTime(day, hour, minute, period),
                  },
                  form
                );
              }}
            >
              <fieldset disabled={busy} className={s.formGrid}>
                <label className={s.fullSpan}>
                  Subject
                  <input name="title" required maxLength={100} placeholder="e.g. LBYCPA1 Pointers Review" />
                </label>
                <div className={s.schedule} role="group" aria-label="Session start in local time">
                  <DatePicker label="Start date" value={day} onChange={setDay} placeholder="Choose date" />
                  <div className={s.clockFields}>
                    <Select label="Hour" placeholder="HH" value={hour} options={hours} onChange={setHour}/>
                    <Select label="Minute" value={minute} options={minutes} onChange={setMinute}/>
                    <Select label="AM / PM" value={period} options={periods} onChange={setPeriod}/>
                  </div>
                  {showTimeError && (!day || !hour) && (
                    <p role="alert" className={s.fullSpan}>Choose a start date and hour in your local time.</p>
                  )}
                </div>
                <label className={s.fullSpan}>
                  Description
                  <textarea
                    rows={3}
                    name="body"
                    required
                    maxLength={2000}
                    placeholder="What topics will you cover? Bring notes or problem sets."
                  />
                </label>
                <label className={s.fullSpan}>
                  Discord invite or voice channel URL
                  <input
                    type="url"
                    name="discord"
                    maxLength={160}
                    required
                    placeholder="https://discord.gg/..."
                  />
                </label>
                <p className={s.formNote}>
                  Any DLSU member can join and see this link. Share a channel they can access.
                </p>
                <div className={s.formActions}>
                  <button type="submit" className={s.primaryBtn}>
                    {busy ? "Posting…" : "Post to Chalkboard"}
                  </button>
                  <button type="button" className={s.secondaryBtn} onClick={() => setFormOpen(false)}>
                    Cancel
                  </button>
                </div>
              </fieldset>
            </form>
          </section>
        )}

        {signedIn && (message || error) && (
          <div className={s.alert} role="alert">
            {message || error}
          </div>
        )}

        {/* Two-Column Classroom Floor Plan */}
        <div className={s.roomGrid}>
          <section id="sessions" className={s.deskArea} aria-label="Study sessions">
            {!signedIn ? (
              <div className={s.hallPassGate}>
                <div className={s.hallPassLanyard} aria-hidden>
                  <svg width="92" height="106" viewBox="0 0 46 53" shapeRendering="crispEdges">
                    <rect x="14" y="0" width="4" height="12" fill="#1c5c40" />
                    <rect x="28" y="0" width="4" height="12" fill="#1c5c40" />
                    <rect x="18" y="10" width="10" height="4" fill="#144430" />
                    <rect x="20" y="14" width="6" height="5" fill="#d5dbe3" />
                    <rect x="21" y="19" width="4" height="3" fill="#8f98a6" />
                    <rect x="4" y="21" width="38" height="30" fill="#1a120c" />
                    <rect x="6" y="23" width="34" height="26" fill="#faf5e8" />
                    <rect x="6" y="23" width="34" height="7" fill="#1c4a38" />
                    <rect x="9" y="25" width="18" height="2" fill="#f5d88e" />
                    <rect x="9" y="33" width="10" height="12" fill="#c9dcd0" />
                    <rect x="12" y="35" width="4" height="4" fill="#1c4a38" />
                    <rect x="10" y="40" width="8" height="5" fill="#1c4a38" />
                    <rect x="22" y="34" width="15" height="2" fill="#1c4a38" />
                    <rect x="22" y="38" width="12" height="1" fill="#6b756e" />
                    <rect x="22" y="41" width="14" height="1" fill="#6b756e" />
                    <rect x="22" y="44" width="1" height="3" fill="#1a120c" />
                    <rect x="24" y="44" width="2" height="3" fill="#1a120c" />
                    <rect x="27" y="44" width="1" height="3" fill="#1a120c" />
                    <rect x="29" y="44" width="1" height="3" fill="#1a120c" />
                    <rect x="31" y="44" width="2" height="3" fill="#1a120c" />
                    <rect x="34" y="44" width="1" height="3" fill="#1a120c" />
                    <rect x="36" y="44" width="1" height="3" fill="#1a120c" />
                  </svg>
                </div>

                <div className={s.hallPassCopy}>
                  <span className={s.hallPassEyebrow}>ROOM 204 · HALL PASS REQUIRED</span>
                  <h2>Study with fellow Lasallians</h2>
                  <p>
                    Use your DLSU Google account to join or host a session. The timer, flashcards and classroom are open to everyone.
                  </p>
                  <button
                    type="button"
                    className={s.chalkBtn}
                    onClick={() => void signIn("google")}
                  >
                    Sign in with Google
                  </button>
                  <p className={s.hallPassFoot}>ADMITS @DLSU.EDU.PH · STUDY HALL ACCESS</p>
                </div>
              </div>
            ) : (
              <>
                <div className={s.deskToolbar}>
                  <header className={s.deskTitle}>
                    <h2>Study sessions</h2>
                    <button type="button" className={s.chalkBtn} aria-expanded={formOpen}
                      onClick={() => formOpen ? setFormOpen(false) : showForm()}>
                      <Plus size={16} aria-hidden />{formOpen ? "Close form" : "Host a session"}
                    </button>
                  </header>
                  <div className={s.searchBox}>
                    <svg width="22" height="22" viewBox="0 0 16 16" aria-hidden shapeRendering="crispEdges">
                      <path fill="currentColor" fillRule="evenodd" d="M3 1h6v2h2v6H9v2H3V9H1V3h2zM4 3v1H3v4h1v1h4V8h1V4H8V3zM10 9h2v2h2v2h2v3h-3v-2h-2v-2h-1z"/>
                    </svg>
                    <input
                      type="search"
                      aria-label="Search study sessions"
                      placeholder="Search subjects or tutors"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && <button aria-label="Clear search" type="button" onClick={event => {
                      event.currentTarget.parentElement?.querySelector("input")?.focus();
                      setQuery("");
                    }}><X size={18} aria-hidden /></button>}
                  </div>
                  <Select className={s.sort} label="Sort sessions" value={sort} onChange={setSort}
                    options={[
                      { value: "time", label: "Start time" },
                      { value: "subject", label: "Subject A–Z" },
                      { value: "attendance", label: "Most joined" },
                    ]}/>
                  <div className={s.filterPills} role="group" aria-label="Filter sessions">
                    {([
                      ["all", "All", sessions.length],
                      ["joined", "Seated", joinedCount],
                      ["hosting", "Hosting", hostingCount],
                    ] as const).map(([id, label, count]) => (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={filter === id}
                        onClick={() => setFilter(id)}
                      >
                        {label} <b>{count}</b>
                      </button>
                    ))}
                  </div>
                </div>

                <p className={s.policy}><span role="status">{rows && `${visible.length} of ${sessions.length} shown · `}</span>Sessions close two hours after they start.</p>
                {!rows && !error && (
                  <div className={s.emptyDesk} role="status">
                    <p>Checking today’s chalkboard…</p>
                  </div>
                )}

                {rows && visible.length === 0 && (
                  <div className={s.emptyDesk} role="status">
                    <div className={s.studyAce} aria-hidden><Ace index={0}/><BookOpen size={34}/></div>
                    <h2>{sessions.length ? "No matching study desks" : "The chalkboard is clear"}</h2>
                    <p>
                      {sessions.length
                        ? "Try a different filter or search keyword."
                        : "No sessions yet. Host a review and invite your classmates."}
                    </p>
                    {sessions.length > 0 ? (
                      <button
                        type="button"
                        className={s.secondaryBtn}
                        onClick={() => {
                          setFilter("all");
                          setQuery("");
                        }}
                      >
                        Clear filters
                      </button>
                    ) : (
                      <button type="button" className={s.primaryBtn} onClick={showForm}>
                        Host a session
                      </button>
                    )}
                  </div>
                )}

                <div className={s.deskList}>
                  {visible.map((topic) => {
                    const state = topic.mine ? "hosting" : topic.joined ? "joined" : "open";
                    const stateLabel = topic.mine ? "HOSTING" : topic.joined ? "SEATED ✓" : "OPEN SEAT";
                    return (
                      <article key={topic.id} className={s.deskSlip} data-state={state}>
                        <header className={s.bellBar}>
                          <span className={s.bellTime}>
                            <Bell size={14} aria-hidden />
                            {formatLocalTime(topic.starts)}
                          </span>
                          <span className={s.statusBadge}>{stateLabel}</span>
                        </header>

                        <div className={s.slipBody}>
                          <h2 translate="no">{topic.title}</h2>
                          <div className={s.metaLine}>
                            <p className={s.slipMeta}>
                              <Users size={14} aria-hidden />
                              <span>{topic.author}</span>
                              <span>·</span>
                              <span>{topic.attendees} joined</span>
                            </p>
                            <ChairRow count={topic.attendees} />
                          </div>
                          <p className={s.slipText} translate="no">{topic.body}</p>
                        </div>

                        <footer className={s.slipActions}>
                          {topic.discord && (
                            <a
                              href={topic.discord}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={s.discordBtn}
                            >
                              <span>Join Discord Call</span>
                              <ExternalLink size={14} aria-hidden />
                            </a>
                          )}
                          {!topic.mine && (
                            <button
                              type="button"
                              disabled={busy}
                              className={topic.joined ? s.secondaryBtn : s.primaryBtn}
                              onClick={() =>
                                void send({ action: topic.joined ? "leave" : "join", id: topic.id })
                              }
                            >
                              {topic.joined ? "Leave Seat" : "Take a Seat"}
                            </button>
                          )}
                          {(Boolean(topic.mine) || officer) && (
                            <button
                              type="button"
                              disabled={busy}
                              className={s.eraseBtn}
                              onClick={() =>
                                confirm("Delete this session and all associated entries?") &&
                                void send({ action: "delete", id: topic.id })
                              }
                            >
                              <Trash2 size={14} aria-hidden />
                              <span>Erase</span>
                            </button>
                          )}
                        </footer>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>

          {/* Right Sidebar: Spiral Notebook with Pomodoro Timer + Quick CpE Flashcard */}
          <aside id="study-tools" className={s.notebook} aria-label="Study notebook, timer, and flashcards">
            <div className={s.spiral} aria-hidden>
              <span /><span /><span /><span /><span /><span /><span />
            </div>
            <div className={s.notebookBody}>
              {/* Pomodoro Desk Timer */}
              <section className={s.pomodoro} aria-label="Study Hall Pomodoro timer">
                <div className={s.pomodoroHead}>
                  <h3>Desk Timer</h3>
                  <span className={bellRang ? s.bellActive : s.bellIdle}>
                    <Bell size={13} aria-hidden />
                    {bellRang ? "DING!" : `${completedRounds} done`}
                  </span>
                </div>

                <div className={s.timerModes} role="group" aria-label="Timer mode">
                  <button
                    type="button"
                    aria-pressed={timerMode === "focus"}
                    onClick={() => switchTimerMode("focus")}
                  >
                    25m Focus
                  </button>
                  <button
                    type="button"
                    aria-pressed={timerMode === "break"}
                    onClick={() => switchTimerMode("break")}
                  >
                    5m Break
                  </button>
                </div>

                <output className={s.timerClock} aria-live="off" data-ringing={bellRang}>
                  {formatClock(secondsLeft)}
                </output>

                <div className={s.timerBtns}>
                  <button
                    type="button"
                    className={s.primaryBtn}
                    onClick={() => {
                      if (secondsLeft === 0) {
                        resetTimer();
                        setTimerRunning(true);
                      } else {
                        setBellRang(false);
                        setTimerRunning((r) => !r);
                      }
                    }}
                  >
                    {timerRunning ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
                    <span>{timerRunning ? "Pause" : secondsLeft === 0 ? "Restart" : "Start"}</span>
                  </button>
                  <button
                    type="button"
                    className={s.secondaryBtn}
                    aria-label="Reset timer"
                    onClick={resetTimer}
                  >
                    <RotateCcw size={14} aria-hidden />
                  </button>
                </div>
              </section>

              {/* Quick CpE Flashcard Flip */}
              <section className={s.flashcardBox} aria-label="Quick CpE flashcard">
                <div className={s.flashcardHead}>
                  <h3>Quick Flashcard</h3>
                  <span>
                    {cardIdx + 1}/{FLASHCARDS.length}
                  </span>
                </div>
                <button
                  type="button"
                  className={s.flashcard}
                  data-flipped={cardFlipped}
                  onClick={() => setCardFlipped((v) => !v)}
                >
                  <span className={s.flashLabel}>{cardFlipped ? "ANSWER" : "PROMPT · TAP TO FLIP"}</span>
                  <strong>{cardFlipped ? activeCard.back : activeCard.front}</strong>
                </button>
                <button
                  type="button"
                  className={s.secondaryBtn}
                  onClick={() => {
                    setCardFlipped(false);
                    setCardIdx((prev) => (prev + 1) % FLASHCARDS.length);
                  }}
                >
                  <RotateCw size={14} aria-hidden />
                  <span>Next Card</span>
                </button>
              </section>

              <div className={s.divider} />

              <div>
                <h2>My Attendance</h2>
                <dl className={s.attendanceStats}>
                  <div><dt>Hosting</dt><dd>{signedIn ? hostingCount : "—"}</dd></div>
                  <div><dt>Seated</dt><dd>{signedIn ? joinedCount : "—"}</dd></div>
                  <div><dt>On board</dt><dd>{signedIn ? sessions.length : "—"}</dd></div>
                </dl>
              </div>

              <nav className={s.hallLinks} aria-label="Hallway links">
                <h3>Down the Hall</h3>
                <Link href="/academics/resources">Grand Library</Link>
                <Link href="/academics/tutorials">Tape Vault</Link>
                <Link href="/academics/projects">Project Museum</Link>
              </nav>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
