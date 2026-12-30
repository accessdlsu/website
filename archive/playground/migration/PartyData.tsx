"use client";

import { useState } from "react";
import Link from "next/link";
import { Ace } from "@/components/site/Ace";
import s from "./PartyData.module.css";

export function AvatarSpecimen() {
  return (
    <div className={s.avatars}>
      <span className={s.avatar} role="img" aria-label="Ada Reyes"><Ace index={0} /></span>
      <div className={s.stack} role="group" tabIndex={0} aria-label="Officers on duty">
        {(["Ada Reyes", "Ben Cruz", "Ciel Lim", "Dan Yu"] as const).map((name, index) => (
          <span key={name} className={s.avatar} role="img" aria-label={name} title={name}>
            <Ace index={[0, 3, 4, 6][index]} />
          </span>
        ))}
      </div>
    </div>
  );
}

const badges = [
  ["Draft", "terminal"],
  ["Officer", "key"],
  ["Published", "star"],
  ["Expiring", "heart"],
  ["Archived", "cart"],
  ["Commit", "commit"],
  ["Bug Hunter", "bug"],
  ["Shielded", "shield"],
  ["Launch Ready", "rocket"],
  ["Quest Clear", "quest"],
  ["Level Up", "level"],
  ["Code Mode", "code"],
  ["Pixel Perfect", "pixel"],
  ["Rare Drop", "gem"],
  ["Top Scorer", "medal"],
] as const;

function BadgeMark({ icon }: { icon: (typeof badges)[number][1] }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
      {icon === "terminal" && <>
        <path fill="#8ef8d1" d="M1 3h2v2h2v2h2v2H5v2H3v2H1v-3h2V9h1V7H3V6H1z"/>
        <path fill="#fff" d="M8 11h7v2H8z"/>
      </>}
      {icon === "key" && <>
        <path fill="#db8534" fillRule="evenodd" d="M1 5h2V3h5v2h2v2h6v6h-2v-2h-2v1h-2V9H9v2H7v2H3v-2H1zm3 1v4h3V6z"/>
        <path fill="#ffda62" fillRule="evenodd" d="M1 4h2V2h5v2h2v2h6v5h-2V9h-2v1h-2V8H9v2H7v2H3v-2H1zm3 1v4h3V5z"/>
        <path fill="#fff8ca" d="M3 3h4v1H3zM10 6h5v1h-5z"/>
      </>}
      {icon === "star" && <>
        <path fill="#ffb83e" d="M7 0h2v2h1v3h5v3h-2v2h-2v2h1v3H9v-2H7v2H4v-3h1v-2H3V8H1V5h5V2h1z"/>
        <path fill="#ffec81" d="M7 1h2v4h1v1h4v1h-2v2h-2v2H6V9H4V7H2V6h4V5h1z"/>
        <path fill="#382128" d="M6 6h1v3H6zm3 0h1v3H9z"/>
      </>}
      {icon === "heart" && <>
        <path fill="#ffbb8c" d="M1 4h2V2h4v2h2V2h4v2h2v5h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1z"/>
        <path fill="#612737" d="M2 5h2V3h2v2h4V3h2v2h2v3h-2v2h-2v2H8v1H7v-1H6v-2H4V8H2z"/>
        <path fill="#ff5460" d="M2 5h2V3h2v2h2v8H7v-1H6v-2H4V8H2z"/>
        <path fill="#fff" d="M3 5h2v2H3z"/>
      </>}
      {icon === "cart" && <>
        <path fill="#c6b9de" d="M1 1h14v12h-2v2H3v-2H1z"/>
        <path fill="#51405c" d="M3 3h10v7H3zm1 9h8v3H4z"/>
        <path fill="#ff9477" d="M4 4h8v4H4z"/>
        <path fill="#ffdc84" d="M5 5h3v1H5zm0 8h1v2H5zm2 0h1v2H7zm2 0h1v2H9z"/>
      </>}
      {icon === "commit" && <>
        <path fill="#9df5d0" d="M0 7h5V5h2v6H5V9H0zm11-2h2v2h3v2h-3v2h-2z"/>
        <path fill="#e56caa" d="M6 6h4v4H6z"/><path fill="#fff0a8" d="M7 7h2v2H7z"/>
      </>}
      {icon === "bug" && <>
        <path fill="#ff8d76" d="M5 4h6v2h2v6h-2v2H5v-2H3V6h2z"/>
        <path fill="#612737" d="M7 2h2v3H7zM1 6h4v2H1zm10 0h4v2h-4zM1 11h4v2H1zm10 0h4v2h-4z"/>
        <path fill="#ffdc84" d="M6 6h1v2H6zm3 0h1v2H9z"/>
      </>}
      {icon === "shield" && <>
        <path fill="#6ec9f1" d="M2 2h12v7l-2 3-4 2-4-2-2-3z"/>
        <path fill="#1c4864" d="M4 4h8v5l-2 2-2 1-2-1-2-2z"/>
        <path fill="#9df5d0" d="M6 8h2v2h2V8h2v2l-4 2-4-2V8z"/>
      </>}
      {icon === "rocket" && <>
        <path fill="#b9a2f0" d="M7 1h4v2h2v4h2v3h-3v2H8v-2H5V7h2z"/>
        <path fill="#ffdc84" d="M8 4h3v3H8zM3 8h3v3H3z"/>
        <path fill="#ff836d" d="M6 11h5v2H9v3H7v-3H5v-2z"/>
        <path fill="#fff" d="M9 5h1v1H9z"/>
      </>}
      {icon === "quest" && <>
        <path fill="#8ef8d1" d="M2 2h2v11H2zm2 1h9v5H4z"/>
        <path fill="#ffcd69" d="M5 4h5v2H5zM11 11h3v3h-3z"/>
        <path fill="#b9a2f0" d="M4 13h8v2H4z"/>
      </>}
      {icon === "level" && <>
        <path fill="#8fdcff" d="M2 1h5v5h2V1h5v5h-5v4h5v5H9v-5H7v5H2v-5h5V6H2z"/>
        <path fill="#b9a2f0" d="M3 2h3v3H3zm7 0h3v3h-3zm-7 9h3v3H3zm7 0h3v3h-3z"/>
      </>}
      {icon === "code" && <>
        <path fill="#8ef8d1" d="M5 2H2v3H0v6h2v3h3v-2H3v-2H2V6h1V4h2zM11 2h3v3h2v6h-2v3h-3v-2h2v-2h1V6h-1V4h-2z"/>
        <path fill="#ffcd69" d="M7 4h2v2H7v4h2v2H7V10H6V6h1z"/>
      </>}
      {icon === "pixel" && <>
        <path fill="#ff8dcc" d="M1 2h6v6H1zM9 9h6v5H9z"/>
        <path fill="#8fdcff" d="M9 2h5v5H9zM2 10h5v4H2z"/>
        <path fill="#ffdc84" d="M7 7h2v2H7z"/>
      </>}
      {icon === "gem" && <>
        <path fill="#d7b7ff" d="M2 4h3V2h6v2h3l1 3-7 7-7-7z"/>
        <path fill="#7049a4" d="M5 5h6l2 2-5 5-5-5z"/>
        <path fill="#8ef8d1" d="M6 5h4l-2 7z"/>
      </>}
      {icon === "medal" && <>
        <path fill="#6ec9f1" d="M4 1h3l1 5 1-5h3l-2 6H6z"/>
        <path fill="#ffcd69" d="M5 7h6l2 2v4l-2 2H5l-2-2V9z"/>
        <path fill="#e56caa" d="M6 9h4v4H6z"/><path fill="#fff0a8" d="M7 10h2v2H7z"/>
      </>}
    </svg>
  );
}

export function BadgeSpecimen() {
  return (
    <div className={s.badgeShelf}>
      {badges.map(([label, icon]) => (
        <span key={label} className={s.tag} data-icon={icon}>
          <BadgeMark icon={icon} />{label}
        </span>
      ))}
    </div>
  );
}

function RobotArcade() {
  return (
    <svg className={s.robotArt} viewBox="0 0 240 156" shapeRendering="crispEdges" role="img" aria-label="A pixel robot holding a green circuit board in an arcade workshop">
      <path fill="#0b2118" d="M0 125h240v31H0zM15 25h28v80H15zM197 16h28v89h-28z" />
      <path fill="#235c3e" d="M20 29h18v71H20zm182-8h18v79h-18zM8 112h224v8H8z" />
      <path fill="#ffcd69" d="M28 38h8v8h-8zm0 15h8v8h-8zm177-30h8v8h-8zm0 15h8v8h-8z" />
      <path fill="#7fd59a" d="M88 24h64v8h8v36h-8v16H88V68h-8V32h8z" />
      <path fill="#123425" d="M96 32h48v8h8v28h-8v8H96v-8h-8V40h8z" />
      <path fill="#ffcd69" d="M104 43h10v10h-10zm30 0h10v10h-10zM119 61h10v5h-10z" />
      <path fill="#8b6ac3" d="M112 16h16v8h-16zm7-8h3v8h-3z" />
      <path fill="#235c3e" d="M74 80h92v44H74z" /><path fill="#7fd59a" d="M86 88h68v28H86z" />
      <path fill="#102b20" d="M98 94h44v16H98z" /><path fill="#ffcd69" d="M104 99h10v6h-10zm18 0h10v6h-10z" />
      <path fill="#1a5137" d="M61 91h13v29H61zm105 0h13v29h-13zM80 124h18v8H80zm62 0h18v8h-18z" />
      <path fill="#ffcd69" d="M26 127h31v5H26zm157 0h31v5h-31z" />
      <path fill="#8b6ac3" d="M37 119h20v5H37zm146 0h20v5h-20z" />
      <path fill="#7fd59a" d="M23 105h5v12h-5zm189 0h5v12h-5z" />
    </svg>
  );
}

const projects = [
  {
    name: "Green Code", serial: "GC-03", type: "Capstone",
    subtitle: "Campus energy tracker", authors: "Ada Reyes & Ben Cruz",
    stack: ["Next.js", "D1", "IoT"],
    event: "Green Code showcase", date: "Aug 14 · 2:00 PM", venue: "Engineering lab · Booth 03",
    demo: "Switch on a load and watch the meter update the campus power dashboard.",
  },
  {
    name: "Orbit Link", serial: "OL-07", type: "Hardware",
    subtitle: "Satellite telemetry", authors: "Ciel Lim & Dan Yu",
    stack: ["ESP32", "LoRa"],
    event: "Radio lab night", date: "Aug 21 · 5:00 PM", venue: "Lab 2 · Station 07",
    demo: "Decode a simulated satellite beacon.",
  },
] as const;

function Cartridge({ project, compact = false }: { project: typeof projects[number]; compact?: boolean }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <article className={s.cartridge} data-compact={compact} data-flipped={flipped} aria-label={project.name}>
      <div className={s.shell}>
        <div className={s.spine}><i/> ACCESS <i/></div>
        <div className={s.rotor}>
          <div className={s.front} inert={flipped}>
            <div className={s.art}>
              {compact ? <Ace index={6}/> : <RobotArcade/>}
              <span>{project.type}</span>
            </div>
            <div className={s.print}>
              <h3>{project.name}</h3>
              <strong>{project.subtitle}</strong>
              <p>{project.authors}</p>
              <div className={s.chips}>{project.stack.map(tag => <span key={tag}>{tag}</span>)}</div>
            </div>
          </div>
          <div className={s.back} inert={!flipped}>
            <small>Demo event · Term 3</small>
            <h3>{project.event}</h3>
            <dl>
              <div><dt>When</dt><dd>{project.date}</dd></div>
              <div><dt>Where</dt><dd>{project.venue}</dd></div>
            </dl>
            <p>{project.demo}</p>
            <Link href="/academics/projects">Browse projects ↗</Link>
          </div>
        </div>
        <footer>
          <span>{project.serial}</span>
          <button type="button" aria-label={`${flipped ? "Show cover" : "Show event details"} for ${project.name}`}
            onClick={() => setFlipped(!flipped)}>
            <svg viewBox="0 0 16 14" width="16" height="14" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
              <path d="M0 3h2V2h8V0h2v2h2v2h2v1h-2v2h-2v1h-2V5H3v2H0zm16 8h-2v1H6v2H4v-2H2v-2H0V9h2V7h2V6h2v3h7V7h3z"/>
            </svg>
            {flipped ? "Back to cover" : "Event details"}
          </button>
        </footer>
      </div>
      <div className={s.pins} aria-hidden/>
    </article>
  );
}

export function ProjectCardSpecimen() {
  return (
    <div className={s.shelf}>
      <Cartridge project={projects[0]} />
      <Cartridge project={projects[1]} compact />
    </div>
  );
}
