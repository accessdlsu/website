"use client";

import { useEffect, useState } from "react";
import s from "./Passport.module.css";

type PassportProps = {
  account: string;
  found: boolean;
  onAccessory: (index: number) => void;
  onEmote: (text: string) => void;
  seated: boolean;
  onSit: () => void;
};

function localDay() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
}

function readStamps(key: string): string[] {
  const days: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
  if (!Array.isArray(days) || !days.every(day => typeof day === "string" && /^\d{4}-\d{1,2}-\d{1,2}$/.test(day))) {
    throw new Error("Invalid stamp history");
  }
  return [...new Set<string>(days)];
}

export function Passport(props: PassportProps) {
  return <Book key={props.account} {...props} />;
}

function Book({ account, found, onAccessory, onEmote, seated, onSit }: PassportProps) {
  const key = "access:passport:v1:" + account;
  const [days, setDays] = useState<string[]>([]);
  const [today, setToday] = useState("");
  const [temporary, setTemporary] = useState(false);
  const [equipped, setEquipped] = useState(0);

  useEffect(() => {
    function refresh() {
      setToday(localDay());
      try {
        const saved = readStamps(key);
        setDays(current => [...new Set([...current, ...saved])]);
      } catch {
        setTemporary(true);
      }
    }
    refresh();
    const timer = window.setInterval(() => setToday(localDay()), 30000);
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [key]);

  function checkIn() {
    const day = localDay();
    setToday(day);
    const next = new Set([...days, day]);
    try {
      for (const saved of readStamps(key)) next.add(saved);
      localStorage.setItem(key, JSON.stringify([...next]));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
    setDays([...next]);
  }

  const count = days.length;
  const stamped = days.includes(today);
  const gear = [
    { name: "None", unlocked: true, goal: "Default" },
    { name: "Gold cap", unlocked: count >= 1, goal: "1 stamp" },
    { name: "Crown", unlocked: found, goal: "Find Ace" },
    { name: "Headphones", unlocked: count >= 7, goal: "7 stamps" },
  ];

  return (
    <details className={s.book}>
      <summary>
        <svg aria-hidden="true" width="28" height="32" viewBox="0 0 14 16" fill="currentColor">
          <path d="M1 0h11v1h1v14H1v-1H0V1h1z" />
          <path fill="#162d25" d="M2 0h1v13h10v1H2zm5 2h2v2h2v2H9v2H7V6H5V4h2zm-2 8h6v1H5z" />
        </svg>
        <strong>Passport</strong>
        <span aria-live="polite">{count} {count === 1 ? "stamp" : "stamps"}</span>
      </summary>
      <div className={s.pages}>
        <section>
          <h3>Daily check-in</h3>
          <div className={s.stamps} aria-hidden="true">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} data-earned={i < count}>{i < count ? "★" : i + 1}</span>
            ))}
          </div>
          <button type="button" disabled={!today || stamped} onClick={checkIn}>
            {stamped ? "✓ Checked in today" : "Collect today’s stamp"}
          </button>
          {temporary && <small role="status">Storage unavailable. New stamps may be lost on reload.</small>}
        </section>
        <section>
          <h3>Achievements & gear</h3>
          <div className={s.gear}>
            {gear.map(({ name, unlocked, goal }, index) => (
              <button type="button" key={name} disabled={!unlocked}
                aria-pressed={equipped === index}
                onClick={() => { setEquipped(index); onAccessory(index); }}>
                {name}<small>{unlocked && "✓ "}{goal}</small>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h3>Emotes</h3>
          <div className={s.emotes}>
            {["Hi!", "GG", "♥", ":D"].map(text => (
              <button type="button" key={text} onClick={() => onEmote(text)}>{text}</button>
            ))}
          </div>
          <button type="button" onClick={onSit}>{seated ? "Stand up" : "Sit down"}</button>
        </section>
      </div>
    </details>
  );
}
