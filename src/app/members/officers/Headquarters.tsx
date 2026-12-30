"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { Select } from "@accessdlsu/ui";
import { Ace, aceNames } from "@/components/site/Ace";
import { ProfileCard, Sprite } from "../ProfileCard";
import foil from "../ProfileCard.module.css";
import { floors, floorFor, rank, type Officer } from "./roster";
import { City, Roof } from "./City";
import { DepartmentArt } from "./DepartmentArt";
import { ExecutiveArt } from "./ExecutiveArt";
import s from "./Headquarters.module.css";

type Team = { label: string; team: Officer[] };
const stops = floors.map((_, i) => i).reverse();
const art = { 0: "archive", 1: "lobby", 11: "vp", 12: "evp", 13: "president" } as const;
const visitors = [
  { floor: 3, x: 72, y: 53, ace: 6 },
  { floor: 7, x: 18, y: 63, ace: 7 },
  { floor: 10, x: 84, y: 46, ace: 4 },
  { floor: 12, x: 29, y: 59, ace: 2 },
];

// Store one bit per floor and one per discovery. No roster or account data is persisted.
function save(key: string, rooms: number, aces: number) {
  try { localStorage.setItem(key, String(rooms | (aces << 14))); } catch { /* Private browsing. */ }
}

function Interior({ floor }: { floor: number }) {
  return floor in art ? <ExecutiveArt kind={art[floor as keyof typeof art]}/> : <DepartmentArt floor={floor}/>;
}

function Nameplates({ people }: { people: Officer[] }) {
  const groups = new Map<string, string[]>();
  for (const person of people) {
    const title = rank(person) === "Officer" ? person.position : rank(person);
    if (!groups.has(title)) groups.set(title, []);
    groups.get(title)!.push(person.name);
  }
  return Array.from(groups, ([title, names]) => <section key={title} className={s.plates}>
    <h3>{title}</h3>
    <ul>{names.map((name, i) => <li key={i} translate="no">{name}</li>)}</ul>
  </section>);
}

function Directory({ team, go }: { team: Officer[]; go: (floor: number) => void }) {
  const [query, setQuery] = useState("");
  const results = team.filter(p => (p.name + " " + p.position).toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <label className={s.search}><Search size={20} aria-hidden/>
      <input type="search" aria-label="Find a current officer" placeholder="Find an officer or position" value={query}
        onChange={event => setQuery(event.target.value)}/>
    </label>
    {query.trim() ? <div className={s.results}>
      {results.map((person, i) => <button key={i} onClick={() => {
        const destination = floorFor(person);
        if (destination === 1) setQuery("");
        go(destination);
      }}>
        <b>{floors[floorFor(person)][0]}</b>
        <span><strong translate="no">{person.name}</strong><small>{person.position}</small></span>
        <ChevronRight aria-hidden/>
      </button>)}
      {!results.length && <p role="status">No matching officers.</p>}
    </div> : <>
      <p className={s.tip}>Choose a floor to meet the team. Find four visiting Aces hidden in the offices.</p>
      <Nameplates people={team.filter(p => floorFor(p) === 1)}/>
      <div className={s.quick}>
        <button onClick={() => go(13)}>PH · President <ArrowUp size={16}/></button>
        <button onClick={() => go(0)}>B1 · Archives <ArrowDown size={16}/></button>
      </div>
    </>}
  </>;
}

function Archive({ history }: { history: Team[] }) {
  const [era, setEra] = useState("0");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const matches = history[Number(era)].team.filter(p =>
    (p.name + " " + p.position).toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.ceil(matches.length / 6);
  return <>
    <div className={s.filters}>
      <Select className={s.picker} label="Past team" value={era}
        options={history.map(({ label }, i) => ({ label, value: String(i) }))}
        onChange={value => { setEra(value); setPage(0); setQuery(""); }}/>
      <label className={s.search}><Search size={18} aria-hidden/>
        <input type="search" aria-label="Search past officers" placeholder="Name or position" value={query}
          onChange={e => { setQuery(e.target.value); setPage(0); }}/>
      </label>
    </div>
    <ul className={s.memorial}>{matches.slice(page * 6, page * 6 + 6).map((p, i) =>
      <li key={i}><strong translate="no">{p.name}</strong><small>{p.position}</small></li>)}</ul>
    {!matches.length && <p role="status">No matching officers.</p>}
    <div className={s.quick}>
      <Link href="/about-us/21st-archives">Explore 21st archives ↗</Link>
      {pages > 1 && <div className={s.pager}>
        <button aria-label="Previous officers" disabled={!page} onClick={() => setPage(page - 1)}><ChevronLeft/></button>
        <span aria-live="polite">{page + 1} / {pages}</span>
        <button aria-label="Next officers" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}><ChevronRight/></button>
      </div>}
    </div>
  </>;
}

export function Headquarters({ year, current, history }: { year: string; current: Officer[]; history: Team[] }) {
  const [floor, setFloor] = useState(1);
  const [target, setTarget] = useState(1);
  const [level, setLevel] = useState(1);
  const [visited, setVisited] = useState(2);
  const [found, setFound] = useState(0);
  const [selected, select] = useState<Officer>();
  const dialog = useRef<HTMLDialogElement>(null);
  const tower = useRef<HTMLDivElement>(null);
  const moving = level !== target || floor !== target;
  const key = "access:hq:" + year;
  useEffect(() => {
    const restore = () => {
      try {
        const saved = Number(localStorage.getItem(key));
        setVisited(2 | (saved & 0x3fff));
        setFound((saved >> 14) & 15);
      } catch { /* Exploration still works without storage. */ }
    };
    const id = window.requestAnimationFrame(restore);
    window.addEventListener("storage", restore);
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener("storage", restore);
    };
  }, [key]);

  useEffect(() => {
    if (!moving) return;
    const timer = window.setTimeout(() => {
      if (level !== target) setLevel(level + Math.sign(target - level));
      else {
        setFloor(target);
        const rooms = visited | (1 << target);
        setVisited(rooms);
        save(key, rooms, found);
      }
    }, level === floor ? 210 : 85);
    return () => window.clearTimeout(timer);
  }, [moving, level, floor, target, visited, found, key]);

  function go(next: number) {
    if (next === target) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce") {
      setFloor(next);
      setLevel(next);
      const rooms = visited | (1 << next);
      setVisited(rooms);
      save(key, rooms, found);
    }
    setTarget(next);
    if (tower.current && tower.current.getBoundingClientRect().top < 0) tower.current.scrollIntoView();
  }

  const [code, title, subtitle] = floors[floor];
  const team = current.filter(p => floorFor(p) === floor);
  const count = stops.filter(i => visited & (1 << i)).length;
  const secrets = visitors.filter((_, i) => found & (1 << i)).length;
  const guest = visitors.findIndex(v => v.floor === floor);
  const visitor = visitors[guest];

  return <main className={s.hq}>
    <div className={s.city}><City/></div>
    <div className={s.block}>
      <Roof/>
      <div className={s.tower} ref={tower}>
        <header className={s.mast}>
          <div><h1>Officer Directory</h1><span>ACCESS HQ • AY {year}</span></div>
          <div className={s.progress}>
            <span>{count === floors.length ? "Tower explored" : count + " / " + floors.length + " floors"}</span>
            <span>{secrets} / 4 Aces</span>
            <div aria-hidden>{stops.slice().reverse().map(i => <i key={i} data-lit={!!(visited & (1 << i))}/>)}</div>
          </div>
        </header>
        <div className={s.cutaway}>
          <nav className={s.lift} aria-label="Elevator">
            <div className={s.display}>
              <span>{moving ? target > floor ? "▲" : "▼" : "◆"} {floors[level][0]}</span>
              <small>{moving ? "To " + floors[target][1] : floors[floor][1]}</small>
            </div>
            <Select className={s.picker + " " + s.mobile} label="Choose a floor" value={String(target)}
              options={stops.map(i => ({ value: String(i), label: floors[i][0] + " · " + floors[i][1] }))}
              onChange={value => go(Number(value))}/>
            <div className={s.buttons}>
              {stops.map(i => <button key={i} aria-label={floors[i][0] + " · " + floors[i][1]} title={floors[i][1]}
                aria-pressed={i === target} data-visited={!!(visited & (1 << i))} onClick={() => go(i)}>
                <b>{floors[i][0]}</b><span>{floors[i][1]}</span>
              </button>)}
            </div>
            <div className={s.shaft} aria-hidden>
              <div style={{ top: (13 - level) / 14 * 100 + "%" }}><i/><i/></div>
            </div>
          </nav>
          <div className={s.office}>
            <div className={s.scene} data-moving={moving}>
              <Interior floor={floor}/>
              {visitor && <button className={s.secret} disabled={moving} aria-pressed={!!(found & (1 << guest))}
                style={{ left: visitor.x + "%", top: visitor.y + "%" }}
                aria-label={"Find " + aceNames[visitor.ace]} onClick={() => {
                  const aces = found | (1 << guest);
                  setFound(aces);
                  save(key, visited, aces);
                }}><Ace index={visitor.ace}/></button>}
              <div className={s.doors} aria-hidden><i/><i/></div>
            </div>
            <div className={s.sign} aria-live="polite">
              <b>{code}</b><div><h2>{title}</h2><span>{subtitle}</span></div>
              <div className={s.arrows}>
                <button disabled={target === 0} aria-label="Go down one floor" onClick={() => go(target - 1)}><ArrowDown/></button>
                <button disabled={target === 13} aria-label="Go up one floor" onClick={() => go(target + 1)}><ArrowUp/></button>
              </div>
            </div>
            <div className={s.records} key={floor} inert={moving}>
              {visitor && !!(found & (1 << guest)) && <p role="status" className={s.found}>★ {aceNames[visitor.ace]} found! {secrets === 4 && "All visitors found!"}</p>}
              {floor === 0 ? <Archive history={history}/> : floor === 1 ? <Directory team={current} go={go}/> :
                !team.length ? <p className={s.tip}>No officers published for this floor yet.</p> :
                floor < 11 ? <Nameplates people={team}/> :
                <div className={s.executives}>
                  {team.map((p, i) => <button key={i} onClick={() => { select(p); dialog.current?.showModal(); }}>
                    <span aria-hidden><Sprite name={p.name} edition={rank(p)}/></span>
                    <span><small>{p.position}</small><strong translate="no">{p.name}</strong></span>
                    <ChevronRight aria-hidden/>
                  </button>)}
                </div>}
            </div>
          </div>
        </div>
      </div>
    </div>
    <dialog ref={dialog} className={s.dialog} aria-label={selected?.name || "Executive card"}
      onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      {selected && <div>
        <header>ACCESS • {code}<button aria-label="Close card" onClick={() => dialog.current?.close()}><X/></button></header>
        <div className={foil.deck}><ProfileCard name={selected.name} edition={rank(selected)} detail={selected.position}/></div>
      </div>}
    </dialog>
  </main>;
}
