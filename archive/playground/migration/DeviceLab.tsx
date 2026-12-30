"use client";

import { useEffect, useState } from "react";
import s from "./DeviceLab.module.css";

const topics = ["Processes and threads", "CPU scheduling", "Memory and paging"];

function Cartridge() {
  return (
    <svg className={s.cart} aria-hidden="true" viewBox="0 0 20 20" shapeRendering="crispEdges">
      <path fill="#437043" d="M2 1h14v2h2v16H2z" />
      <path fill="#a2da70" d="M2 1h13v2h2v13H2z" />
      <path fill="#152d25" d="M4 3h11v9H4zM5 15h10v4H5z" />
      <path fill="#67c6a0" d="M5 4h9v6H5z" />
      <path fill="#275344" d="M5 9h2V7h2V5h1v2h2v2h2v2H5z" />
      <path fill="#ffdc79" d="M12 5h2v2h-2zM6 16h2v3H6zM9 16h2v3H9zM12 16h2v3h-2z" />
      <path fill="#e5ffb6" d="M2 1h13v1H2zM3 13h5v1H3z" />
    </svg>
  );
}

export function ResponsiveShellSpecimen() {
  const [width, setWidth] = useState(900);
  const [open, setOpen] = useState(false);
  const mode = width < 640 ? "Drawer" : width < 900 ? "Bar" : "Rail";
  function resize(next: number) {
    setWidth(next);
    setOpen(false);
  }

  return (
    <div className={s.lab}>
      <div className={s.controls} role="group" aria-label="Viewport presets in pixels">
        {[320, 640, 900, 1280].map(size => (
          <button key={size} type="button" aria-pressed={width === size} onClick={() => resize(size)}>
            {size}
          </button>
        ))}
      </div>
      <div className={s.stage}>
        <div className={s.console} style={{ width: `${width / 12.8}%` }}>
          <div className={s.screen} data-mode={mode}>
            {mode === "Drawer" && (
              <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
                {open ? "−" : "+"} Menu
              </button>
            )}
            {(mode !== "Drawer" || open) && (
              <div className={s.nav}>
                <strong>ACCESS</strong><span>Courses</span><span>Resources</span>
              </div>
            )}
            <div className={s.course}>
              <Cartridge />
              <strong>Course resources</strong>
              <b>CPE 312 · Operating Systems</b>
              <div className={s.stats}>
                <span>12 reviewers</span><span>4 lab manuals</span><span>2025 final exam</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <label className={s.resize}>
        Viewport
        <input type="range" min={320} max={1280} value={width}
          aria-valuetext={`${width} pixels, ${mode} navigation`}
          onChange={e => resize(e.currentTarget.valueAsNumber)} />
        <span aria-hidden="true">{width}px · {mode}</span>
      </label>
      <p>Drawer below 640px · Bar from 640px · Rail from 900px</p>
    </div>
  );
}

export function FoldableSpecimen() {
  const [posture, setPosture] = useState("Auto");
  const [detected, setDetected] = useState("Cover");
  useEffect(() => {
    const across = matchMedia("(horizontal-viewport-segments: 2)");
    const stacked = matchMedia("(vertical-viewport-segments: 2)");
    const folded = matchMedia("(device-posture: folded)");
    const queries = [across, stacked, folded];
    function detect() {
      setDetected(stacked.matches ? "Tabletop" : across.matches ? (folded.matches ? "Book" : "Flat") : "Cover");
    }
    detect();
    queries.forEach(query => query.addEventListener("change", detect));
    return () => queries.forEach(query => query.removeEventListener("change", detect));
  }, []);
  const mode = posture === "Auto" ? detected : posture;
  return (
    <div className={s.lab}>
      <div className={s.controls} role="group" aria-label="Fold posture">
        {["Auto", "Cover", "Book", "Tabletop", "Flat"].map(option => (
          <button type="button" key={option} aria-pressed={posture === option} onClick={() => setPosture(option)}>
            {option}
          </button>
        ))}
      </div>
      <div className={s.fold} data-mode={mode}>
        <div className={s.pane}>
          <Cartridge />
          <b>CPE 312 · Operating Systems</b>
          <p>12 reviewers, 4 lab manuals, and the 2025 final exam, filed by Ciel Lim.</p>
        </div>
        {mode !== "Cover" && <div className={s.hinge} aria-hidden="true" />}
        <div className={s.pane}>
          <strong>Outline</strong>
          <ol>{topics.map(topic => <li key={topic}>{topic}</li>)}</ol>
        </div>
      </div>
      <p role="status">{mode} · {mode === "Cover" ? "Single column" : mode === "Flat" ? "Dual screen" : "32px hinge clearance"}</p>
    </div>
  );
}
