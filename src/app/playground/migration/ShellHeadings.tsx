"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { SectionContainer } from "@accessdlsu/ui";
import s from "./ShellHeadings.module.css";

export function PageHeaderSpecimen() {
  const [centered, setCentered] = useState(false);
  const [file, setFile] = useState("");
  const picker = useRef<HTMLInputElement>(null);

  return (
    <header className={s.library} data-centered={centered}>
      <svg className={s.books} aria-hidden="true" viewBox="0 0 36 30" shapeRendering="crispEdges">
        <path fill="#060e0c" d="M1 23h2V5h7V2h10v7h2V5h6v3h2v6h2v6h2v3h1v5H1z" />
        <path fill="#68b968" d="M4 6h6v17H4zM11 3h8v20h-8z" />
        <path fill="#b6f68c" d="M4 6h5v2H6v14H4zm7-3h7v2h-5v17h-2z" />
        <path fill="#235947" d="M6 10h4v6H6zm7-3h6v9h-6zm0 12h6v2h-6z" />
        <path fill="#fff5bf" d="M7 11h2v1H7zm0 2h2v1H7zm7-4h1V8h2v1h-1v2h-1v2h-1zm-9 9h4v2H5z" />
        <path fill="#db843d" d="M21 7h6v2h2v6h2v5h2v2h-6v-2h-2v-5h-2v-5h-2z" />
        <path fill="#ffdc75" d="M21 7h6v2h-4v1h-2zm3 5h5v2h-5zm2 6h5v2h-5z" />
        <path fill="#875235" d="M2 24h32v3H2zM5 27h4v2H5zm22 0h4v2h-4z" />
        <path fill="#f6ba69" d="M2 23h32v2H2z" />
      </svg>
      <div className={s.copy}>
        <span>Academics / Library</span>
        <h1>Course resources</h1>
        <p>Reviewers, lab manuals, and past exams by course code.</p>
      </div>
      <div className={s.actions}>
        <button type="button" className={s.align} aria-label="Center header" title="Center header"
          aria-pressed={centered} onClick={() => setCentered(!centered)}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 10 10" fill="currentColor">
            <path d="M0 1h10v1H0zm2 2h6v1H2zM0 5h10v1H0zm2 2h6v1H2z" />
          </svg>
        </button>
        <input hidden type="file" ref={picker} aria-label="Course file"
          onChange={event => setFile(event.target.files?.[0]?.name ?? "")} />
        <button type="button" onClick={() => picker.current?.click()}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 9 9" fill="currentColor">
            <path d="M4 0h1v1h1v1h1v1h1v1H6V3H5v3H4V3H3v1H1V3h1V2h1V1h1zM0 6h1v2h7V6h1v3H0z" />
          </svg>
          Upload a file
        </button>
      </div>
      <p role="status" className={s.file}>{file && `Local preview · ${file}`}</p>
    </header>
  );
}

const events = [
  ["Jul 04", "Arduino lab", "8 seats"],
  ["Jul 12", "Code sprint", "Full"],
  ["Jul 25", "PCB workshop", "5 seats"],
];

export function SectionHeaderSpecimen() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <section className={s.events}>
      <header className={s.heading}>
        <svg className={s.ticket} aria-hidden="true" viewBox="0 0 32 22" shapeRendering="crispEdges">
          <path fill="#d58144" d="M2 2h28v2h2v5h-2v5h2v6h-2v2H2v-2H0v-6h2V9H0V4h2z" />
          <path fill="#ffde83" d="M2 0h28v2h2v5h-2v2h-2v3h2v2h2v4h-2v2H2v-2H0v-4h2v-2h2V9H2V7H0V2h2z" />
          <path fill="#683c2d" d="M20 0h2v3h-2zm0 5h2v3h-2zm0 5h2v3h-2zm0 5h2v3h-2zM11 4h2v3h2v1h3v2h-2v2h-1v4h-2v-2h-2v2H9v-4H8v-2H6V8h3V7h2zm13 1h3v2h-3zm0 4h2v2h-2zm0 4h3v2h-3z" />
          <path fill="#fff5c9" d="M3 1h15v2H3zM1 3h2v3H1z" />
        </svg>
        <div className={s.copy}>
          <span>Term 3 · 2026</span>
          <h2>Upcoming events</h2>
          <p>Three events on the calendar. One is full.</p>
        </div>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {open ? "Show less" : "See all"}
          <i aria-hidden="true" />
        </button>
      </header>
      <ul id={id} hidden={!open}>
        {events.map(([date, title, seats]) => (
          <li key={title}><time dateTime={`2026-07-${date.slice(-2)}`}>{date}</time>{title}<strong>{seats}</strong></li>
        ))}
      </ul>
    </section>
  );
}

export function SectionContainerSpecimen() {
  const [width, setWidth] = useState(100);
  const [gutter, setGutter] = useState<number | null>(null);
  const [pixels, setPixels] = useState(0);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setPixels(Math.round(entry.contentRect.width)));
    if (content.current) observer.observe(content.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={s.layout}>
      <div className={s.controls}>
        <label>Width <output>{width}%</output>
          <input type="range" min="50" max="100" step="5" value={width}
            aria-valuetext={width + "%"} onChange={event => setWidth(event.target.valueAsNumber)} />
        </label>
        <label>Gutters
          <select value={gutter ?? "auto"} onChange={event =>
            setGutter(event.target.value === "auto" ? null : Number(event.target.value))}>
            <option value="auto">Auto</option>
            {[8, 16, 24, 32].map(size => <option key={size} value={size}>{size}px</option>)}
          </select>
        </label>
      </div>
      <div className={s.ruler} aria-hidden="true" />
      <div className={s.stage} style={{ width: width + "%", "--gutter": gutter === null ? undefined : gutter + "px" } as CSSProperties}>
        <SectionContainer className={gutter === null ? s.column : s.manual}>
          <div ref={content} className={s.content} aria-hidden="true">
            <b /><b /><b />
          </div>
        </SectionContainer>
      </div>
      <p><span>{pixels}px</span> content · 1120px max section width</p>
    </div>
  );
}
