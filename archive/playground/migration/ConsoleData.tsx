"use client";

import { useState, type ReactNode } from "react";
import { Odometer, TextDecode } from "@accessdlsu/ui";
import { Ace } from "@/components/site/Ace";
import s from "./ConsoleData.module.css";

export const LOADED_REVIEWERS = [
  "CPE 311 · Software Design — 18 files",
  "CPE 312 · Operating Systems — 24 files",
  "CPE 313 · Computer Networks — 31 files",
  "CPE 314 · Embedded Systems — 12 files",
  "CPE 315 · Data Structures — 27 files",
];

export function TextSpecimen() {
  const [title, setTitle] = useState("Hello, world!");
  const [pixel, setPixel] = useState(true);
  const space = title.trim() === "42";
  const missing = title.trim() === "404";
  return (
    <section className={s.editor} aria-label="Live typography editor">
      <div className={s.source}>
        <header><b aria-hidden>{"</>"}</b> intro.tsx</header>
        <div className={s.code}>
          <p><i>01</i><em>const</em> title =</p>
          <label><i>02</i><input aria-label="Edit the preview headline" spellCheck={false}
            maxLength={36} value={title} placeholder="Type a headline" onChange={e => setTitle(e.target.value)} /></label>
          <p><i>03</i><em>const</em> pixel = <button type="button" aria-pressed={pixel} onClick={() => setPixel(!pixel)}>{String(pixel)}</button></p>
          <p><i>04</i><span>{"<Intro"}</span> title={"{title}"}</p>
          <p><i>05</i> pixel={"{pixel}"}<span>{" />"}</span></p>
        </div>
        <p className={s.tip}>Toggle the boolean to switch fonts. Try typing 42 or 404 as the title.</p>
      </div>
      <div className={s.preview} data-pixel={pixel} data-scene={space ? "orbit" : missing ? "cave" : "field"}>
        <div className={s.horizon} aria-hidden><Ace index={space ? 6 : missing ? 7 : 0}/></div>
        <small>{space ? "Deep space · 0x2A" : missing ? "Hidden level · 0x194" : "Level 01 · First boot"}</small>
        <h2>{title.trim() || "Untitled"}</h2>
        <h3>{space ? "The universe returned an integer" : missing ? "Route not found" : "Ace needs a co-op partner"}</h3>
        <p>{space ? "After seven and a half million years, the program finally exited. Now find the question."
          : missing ? "Ace dug through every directory. Try going up one level with cd .."
          : "The board is powered up. Write your first program and make the LED blink."}</p>
      </div>
    </section>
  );
}

export function OdometerSpecimen() {
  const [count, setCount] = useState(984);
  return (
    <button type="button" className={s.counter} onClick={() => setCount(count === 984 ? 1121 : 984)}
      aria-label={`${count} downloads. Toggle count`}>
      <Odometer value={count} />
    </button>
  );
}

export function TextDecodeSpecimen() {
  const [synced, setSynced] = useState(false);
  return (
    <button type="button" className={s.decode} onClick={() => setSynced(!synced)}>
      <TextDecode text={synced ? "INDEX SYNCED" : "SYNC PENDING"} />
    </button>
  );
}

type SkeletonProps = {
  children: ReactNode;
  loading?: boolean;
  className?: string;
  block?: boolean;
};

export function Skeleton({ children, loading = true, block, className }: SkeletonProps) {
  const Tag = block ? "div" : "span";
  return (
    <Tag className={[s.skeleton, className].filter(Boolean).join(" ")} aria-busy={loading}>
      <Tag className={s.skeletonContent} inert={loading}>{children}</Tag>
      {loading && <span className={s.skeletonPixel} aria-hidden />}
    </Tag>
  );
}

export function SkeletonBlockSpecimen() {
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState("All");
  const pending = (name: string) => loading && (target === "All" || target === name);
  return (
    <section className={s.memory}>
      <header>
        <div role="group" aria-label="Skeleton target">
          {["All", "Avatar", "Text", "Button"].map(name =>
            <button key={name} type="button" aria-pressed={target === name}
              onClick={() => { setTarget(name); setLoading(true); }}>{name}</button>
          )}
        </div>
        <button type="button" onClick={() => setLoading(!loading)}>{loading ? "Reveal" : "Reload"}</button>
      </header>
      <div className={s.sample}>
        <Skeleton loading={pending("Avatar")} className={s.avatar}><Ace index={6}/></Skeleton>
        <div>
          <h4><Skeleton loading={pending("Text")}>Embedded Systems</Skeleton></h4>
          <small>Archive / <Skeleton loading={pending("Text")}>12 files</Skeleton></small>
        </div>
        <Skeleton loading={pending("Button")}>
          <button type="button" onClick={() => { setTarget("All"); setLoading(true); }}>Sync</button>
        </Skeleton>
      </div>
    </section>
  );
}
