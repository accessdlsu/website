"use client";

import { Atrium } from "./Atrium";
import { LaunchPad } from "./LaunchPad";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, ChevronDown, Search, Stamp, Ticket, X } from "lucide-react";
import { Ace } from "@/components/site/Ace";
import s from "./museum.module.css";

export type MuseumExhibit = {
  id: number;
  title: string;
  excerpt: string;
  published_at: string;
};

type RelicId = "laurel" | "amphora" | "owl";

type MuseumPassState = {
  relics: RelicId[];
  stamped: number[];
};

const PASS_KEY = "access-museum-pass";
function formatExhibitDate(stamp?: string | null) {
  if (!stamp) return "Permanent Collection";
  const iso = stamp.includes("T") ? stamp : stamp.replace(" ", "T") + "Z";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return stamp.slice(0, 10);
  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeZone: "Asia/Manila",
  }).format(parsed);
}

function exhibitCode(id: number) {
  return `EXH #${String(id).padStart(3, "0")}`;
}

function readPass(): MuseumPassState {
  try {
    const raw = localStorage.getItem(PASS_KEY);
    if (!raw) return { relics: [], stamped: [] };
    const parsed = JSON.parse(raw) as Partial<MuseumPassState>;
    const relics = Array.isArray(parsed.relics)
      ? parsed.relics.filter((r): r is RelicId => r === "laurel" || r === "amphora" || r === "owl")
      : [];
    const stamped = Array.isArray(parsed.stamped)
      ? parsed.stamped.filter((n): n is number => typeof n === "number" && Number.isFinite(n))
      : [];
    return { relics, stamped };
  } catch {
    return { relics: [], stamped: [] };
  }
}

function savePass(next: MuseumPassState) {
  try {
    localStorage.setItem(PASS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage restrictions
  }
}

function useMuseumLighting() {
  const [night, setNight] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const hour = new Date().getHours();
      let dark = hour < 6 || hour >= 18;
      try {
        const override = sessionStorage.getItem("access-museum-night");
        if (override !== null) dark = override === "true";
      } catch { /* Use local time when storage is blocked. */ }
      setNight(dark);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  function toggle() {
    setNight(!night);
    try { sessionStorage.setItem("access-museum-night", String(!night)); }
    catch { /* Keep the selection for this view. */ }
  }
  return [night, toggle] as const;
}

function explorerRank(pass: MuseumPassState) {
  const score = pass.relics.length * 2 + pass.stamped.length;
  if (pass.relics.length === 3 && pass.stamped.length >= 1) return "Grand Curator";
  if (score >= 4) return "Art Patron";
  if (score >= 1) return "Museum Guide";
  return "Visitor";
}

const relics = [
  { id: "laurel", name: "Golden laurel" },
  { id: "amphora", name: "Attic amphora" },
  { id: "owl", name: "Athena’s owl" },
] as const;

function Relic({ id }: { id: RelicId }) {
  return (
    <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden>
      {id === "laurel" && <>
        {[false,true].map(side => <g key={String(side)} transform={side ? "translate(32) scale(-1 1)" : undefined}>
          <path d="M11 4Q-3 20 20 29" stroke="#4b2b25" strokeWidth="3" fill="none"/>
          {[[8,10,32],[5,16,-20],[7,22,-52],[12,26,-72],[7,15,45],[9,21,21],[14,25,6]].map(([x,y,a]) =>
            <g key={y} transform={`translate(${x} ${y}) rotate(${a})`}>
              <path d="M0 0l-3-3v-6l5 3v4z" fill="#eca33c" stroke="#562e21"/>
              <path fill="#fff59d" d="M-2-7h1v2h1v3h-1v-2h-1z"/>
            </g>)}
        </g>)}
        <path fill="#ec6650" stroke="#582335" d="M11 25l5 2 5-2v5l-5-2-5 2z"/>
        <path fill="#ffe68b" d="M15 26h2v3h-2z"/>
      </>}
      {id === "amphora" && <>
        <path d="M12 10Q1 1 4 13l5 6m11-9Q31 1 28 13l-5 6" fill="none" stroke="#642d28" strokeWidth="4"/>
        <path d="M12 10Q1 1 4 13l5 6m11-9Q31 1 28 13l-5 6" fill="none" stroke="#fcaa51" strokeWidth="1.5"/>
        <path fill="#c75133" stroke="#421f29" strokeWidth="2" d="M10 3h12v3h-2v5l5 3v6l-6 6v2h3v2H10v-2h3v-2l-6-6v-6l5-3V6h-2z"/>
        <path fill="#ffad5b" d="M10 3h12v2H10zm3 4h3v5l-5 4v4l3 4-5-4v-5l4-4zM10 28h12v1H10z"/>
        <path fill="#302438" d="M7 14h18v7H7zm5-6h8v2h-8z"/>
        <path fill="#ffd878" d="M8 16h4v3H8zm8-1 3 2-3 3-3-3zm4 1h4v3h-4z"/>
      </>}
      {id === "owl" && <>
        <path d="M4 3l8 4h8l8-4-2 10 3 10-5-2-4 7h-8l-4-7-5 2 3-10z" fill="#884338" stroke="#331e2c" strokeWidth="2"/>
        <path fill="#ffd28a" d="M10 16h12v6h-2v3h-8v-3h-2z"/>
        {[10,22].map(x => <g key={x}>
          <circle cx={x} cy="13" r="6" fill="#ffba51" stroke="#502633"/>
          <circle cx={x} cy="13" r="4" fill="#142132"/>
          <path d={`M${x-2} 10h2v2h-2z`} fill="white"/>
        </g>)}
        <path d="M13 16h6l-3 4zM9 27h5v2H9zm9 0h5v2h-5z" fill="#ffb027" stroke="#552829"/>
        <path d="M12 20l2 2 2-2 2 2 2-2" stroke="#b36736" fill="none"/>
      </>}
    </svg>
  );
}

const guides = [
  [0, "Curator Ace", "Ready for liftoff? Tap the rocket to send Ace through the skylight!"],
  [2, "Engineer Ace", "Open a project below to read about the build and find any links its team shared."],
  [4, "Archivist Ace", "Stamp a project to record your visit. Your pass stays in this browser."],
  [5, "Frost Ace", "Look for a laurel, a vase and an owl. All three are hiding in this room."],
] as const;

function usePass() {
  const [pass, setPass] = useState<MuseumPassState>({ relics: [], stamped: [] });
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPass(readPass()));
    return () => cancelAnimationFrame(frame);
  }, []);
  function update(next: MuseumPassState) {
    setPass(next);
    savePass(next);
  }
  function stamp(id: number) {
    const stamped = pass.stamped.includes(id)
      ? pass.stamped.filter(n => n !== id) : [...pass.stamped, id];
    update({ ...pass, stamped });
  }
  return { pass, stamp, update };
}

function Lighting({ night, toggle }: { night: boolean; toggle: () => void }) {
  return <button className={s.light} onClick={toggle} aria-label="Night lighting" aria-pressed={night}>
    <svg viewBox="0 0 48 24" aria-hidden shapeRendering="crispEdges">
      <path fill="#122637" d="M8 0h32v2h4v2h2v4h2v8h-2v4h-2v2h-4v2H8v-2H4v-2H2v-4H0V8h2V4h2V2h4z"/>
      <path fill="#ffdb86" d="M8 2h32v2h4v4h2v8h-2v4h-4v2H8v-2H4v-4H2V8h2V4h4z"/>
      <path fill={night ? "#262859" : "#359ed4"} d="M9 4h30v2h3v3h2v6h-2v3h-3v2H9v-2H6v-3H4V9h2V6h3z"/>
      {night ? <path fill="#fff6bc" d="M12 7h1v2h2v1h-2v2h-1v-2h-2V9h2zM19 13h2v2h-2zM23 7h1v1h-1zM9 15h1v1H9z"/>
        : <path fill="#edfcff" d="M24 15v-2h3v-3h3V8h5v2h2v3h4v2zM20 17h10v1H20z"/>}
      <g className={s.orb}>
        <path fill={night ? "#929cd6" : "#e78b2b"} d="M11 5h6v2h3v3h1v5h-2v2h-2v2h-6v-2H9v-2H7v-5h1V7h3z"/>
        <path fill={night ? "#f3faff" : "#ffeb70"} d="M11 5h6v2h2v3h1v4h-2v2h-7v-1H9v-2H8v-3h1V7h2z"/>
        <path fill={night ? "#b8c9ed" : "#fffbd2"} d={night ? "M11 8h3v3h-3zM16 13h2v2h-2z" : "M11 8h4v1h-3v2h-2V9h1z"}/>
      </g>
    </svg>
  </button>;
}

function Inspect({ title, close, children }: {
  title: string; close: () => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className={s.inspect} aria-label={title}
    onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div>
      <header><strong>{title}</strong><button aria-label="Close inspection" onClick={close}><X size={18}/></button></header>
      {children}
    </div>
  </dialog>;
}

function CatalogPlate({ id }: {id:number}) {
  return <div className={s.plate} aria-hidden>
    <svg viewBox="0 0 96 52" shapeRendering="crispEdges">
      {[false,true].map(side => <g key={String(side)} transform={side ? "translate(96) scale(-1 1)" : undefined}>
        {[8,20,32,44].map((y,i) => <g key={y}>
          <path d={`M4 ${y}h12l6 ${i<2 ? 5:-5}h13`} stroke="#5be7b4" strokeWidth="2" fill="none"/>
          <path d={`M3 ${y-2}h5v5H3z`} fill="#ffdc67"/>
        </g>)}
      </g>)}
      <path fill="#0c2139" stroke="#fff4c1" strokeWidth="2" d="M29 7h38v38H29z"/>
      <g transform="translate(33 11) scale(.4167)"><Ace index={id % 8} headOnly/></g>
    </svg>
    <b>{exhibitCode(id)}</b>
  </div>;
}

type HallProps = { search: string; items: MuseumExhibit[]; page: number; hasNext: boolean };

export function MuseumHall({ search, items, page, hasNext }: HallProps) {
  const [night, toggle] = useMuseumLighting();
  const [inspecting, setInspecting] = useState<MuseumExhibit | null>(null);
  const [spark, setSpark] = useState<RelicId | null>(null);
  const [found, setFound] = useState("");
  const [guide, setGuide] = useState<number | null>(null);
  const { pass, stamp, update } = usePass();
  const wing = (n: number) => `/academics/projects?page=${n}&q=${encodeURIComponent(search)}`;
  return (
    <main className={s.page} data-night={night}>
      <header className={s.hall} onKeyDown={event => {
        if (event.key === "Escape") { setGuide(null); setFound(""); }
      }}>
        <div className={s.architecture}><Atrium night={night}/></div>
        <div className={s.heading}>
          <div className={s.marquee}>
            <svg aria-hidden viewBox="0 0 240 36" shapeRendering="crispEdges">
              {[false,true].map(mirror => (
                <g key={String(mirror)} transform={mirror ? "translate(240 0) scale(-1 1)" : undefined}>
                  <path fill="#102734" d="M0 12h33v22H10v-4H6v-5H2v-6H0z"/>
                  <path fill="#bc652e" d="M2 14h26v17H12v-4H8v-5H4v-4H2z"/>
                  <path fill="#ffdc74" d="M2 14h24v3H2zM6 20h17v3H6zM10 26h14v3H10z"/>
                  <path fill="#fff5b7" d="M2 14h18v1H2zM6 20h12v1H6zM10 26h6v1h-6z"/>
                </g>
              ))}
              <path fill="#102734" d="M23 10h81V8h6V5h6V1h8v4h6v3h6v2h81v4h5v18h-5v4H23v-4h-5V14h5z"/>
              <path fill="#bb682c" d="M25 12h190v4h5v14h-5v4H25v-4h-5V16h5z"/>
              <path fill="#ffe189" d="M25 12h82v-2h6V7h5V3h4v4h5v3h6v2h82v4h5v12h-5v4H25v-4h-5V16h5z"/>
              <path fill="#063840" d="M27 14h186v4h5v8h-5v4H27v-4h-5v-8h5z"/>
              <path fill="#107062" d="M28 15h184v6H28z"/>
              <path fill="#fff7c3" d="M27 12h78v1H27zM135 12h78v1h-78zM32 19h2v2h2v2h-2v2h-2v-2h-2v-2h2zM206 19h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/>
              <path fill="#08363c" d="M118 6h4v2h3v2h3v4h-16v-4h3V8h3z"/>
              <path fill="#4af6cd" d="M119 7h2v2h2v2h-2v2h-2v-2h-2V9h2z"/>
              <path fill="white" d="M119 8h2v2h-2z"/>
            </svg>
            <small>ACCESS Science Museum</small>
          </div>
          <h1>Project Gallery</h1>
        </div>
        <Lighting night={night} toggle={toggle}/>
        <span className={s.left} aria-hidden/>
        <span className={s.right} aria-hidden/>
        <LaunchPad/>
        {guides.map(([ace,name], i) => (
          <button key={ace} className={s.guide} data-seat={i} aria-expanded={guide === i}
            aria-label={name} onClick={() => { setFound(""); setGuide(guide === i ? null : i); }}>
            <Ace index={ace}/>
            <svg className={s.prop} viewBox="0 0 32 32" aria-hidden shapeRendering="crispEdges">
              {i === 0 && <g>
                <g transform="translate(4 -10)">
                  <path fill="#281a2a" d="M4 5h2V1h11v4h3v6H4z"/>
                  <path fill="#885032" d="M7 2h9v5H7zM5 8h14v2H5z"/>
                  <path fill="#ffcd75" d="M7 5h9v2H7z"/>
                </g>
                <path fill="#372337" d="M24 13h6v2h2v6h-2v2h-3v6h-3v-8h-2v-6h2z"/>
                <path fill="#9bf6e4" d="M24 15h6v6h-6z"/><path fill="white" d="M25 16h3v2h-3z"/>
              </g>}
              {i === 1 && <g transform="translate(25 17) rotate(24)">
                <path d="M-4-5h3v4h3v-4h3v6H3v2H2v11h-4V3h-2z" fill="#a1bccc" stroke="#172137"/>
                <path d="M-1 5h2v7h-2z" fill="#ed8051"/>
              </g>}
              {i === 2 && <g>
                <path d="M12 20h7l2 2 2-2h7v9h-7l-2 2-2-2h-7z" fill="#a43433" stroke="#281728"/>
                <path d="M13 19h6v1h1v7h-7zm9 1h1v-1h6v8h-7z" fill="#fff0bd"/>
                <path stroke="#9b5e3b" d="M14 22h5m4 0h5m-14 2h4m5 0h4"/>
              </g>}
              {i === 3 && <g>
                <path stroke="#5b342e" strokeWidth="2" d="M26 13v18"/>
                <path d="M26 7l5 6-5 6-5-6z" fill="#73f6ff" stroke="#1e2158"/>
                <path d="M26 9v6l-3-2z" fill="white"/>
              </g>}
            </svg>
          </button>
        ))}
        {relics.map(({id,name}) => (
          <button key={id} className={s.relic} data-piece={id} aria-label={name}
            aria-pressed={pass.relics.includes(id)}
            onClick={() => {
              setGuide(null);
              const owned = pass.relics.includes(id);
              setFound(name + (owned ? " · Already collected" : " · Added to your pass"));
              if (!owned) {
                update({...pass,relics:[...pass.relics,id]});
                setSpark(id);
              }
            }}>
            <Relic id={id}/>
            {spark === id && <span className={s.spark} aria-hidden/>}
          </button>
        ))}
        {(guide !== null || found) && (
          <div className={s.bubble}>
            {guide !== null && <div className={s.portrait}><Ace index={guides[guide][0]}/></div>}
            <div role="status">
              <strong>{guide === null ? "Museum find" : guides[guide][1]}</strong>
              {guide === null ? found : guides[guide][2]}
            </div>
            <button aria-label="Close message" onClick={() => { setGuide(null); setFound(""); }}>×</button>
          </div>
        )}
        <a className={s.enter} href="#colonnade">
          <Ticket size={22} aria-hidden/>Explore projects<ChevronDown size={20} aria-hidden/>
        </a>
      </header>
      <aside className={s.ticket} aria-label="Explorer pass">
        <div className={s.passport}>
          <Ace index={0} headOnly/>
          <div><small>Explorer pass</small><strong>{explorerRank(pass)}</strong>
          <span>{pass.relics.length} of 3 relics found</span>
          <div className={s.progress} aria-hidden>{relics.map(({id},i) => <i key={id} data-lit={i<pass.relics.length}/>)}</div></div>
        </div>
        <div className={s.slots} aria-live="polite">
          {relics.map(({id,name}) => <span key={id} data-found={pass.relics.includes(id)}>
            <i><Relic id={id}/></i>
            {name}
          </span>)}
        </div>
        <div className={s.stub}>
          <Stamp size={20} aria-hidden/><strong>{String(pass.stamped.length).padStart(2,"0")}</strong>
          <small>Visit stamps</small>
        </div>
      </aside>
      <section id="colonnade" className={s.collection}>
        <div className={s.desk}>
          <div className={s.sign}>
            <span aria-label={`Hall ${page}`}>{String(page).padStart(2,"0")}</span>
            <div><small>Exhibition hall</small><h2>Member projects</h2></div>
          </div>
          {(items.length > 0 || search) && <form key={search} action="/academics/projects#colonnade" role="search">
            <input name="q" maxLength={100} aria-label="Search projects" placeholder="Find a project…" defaultValue={search}/>
            {search && <Link href="/academics/projects#colonnade" aria-label="Clear search"><X size={18}/></Link>}
            <button aria-label="Search"><Search size={20}/></button>
          </form>}
        </div>
        {!items.length && <div className={s.notice}>
          <Ace index={search ? 4 : 0} headOnly/>
          <div>
            <small>{search ? "Catalog search" : "Curator Ace"}</small>
            <p>{search ? <>No projects match “<span translate="no">{search}</span>”.</> :
              "No member projects have been published yet."}</p>
          </div>
          {search && <Link href="/academics/projects#colonnade">Show all projects</Link>}
        </div>}
        <div className={s.grid}>
          {items.map(item => {
            const href = wing(page) + "&id=" + item.id;
            const stamped = pass.stamped.includes(item.id);
            return <article key={item.id} className={s.exhibit} data-stamped={stamped}>
              <Link href={href}>
                <div className={s.niche}><CatalogPlate id={item.id}/></div>
                <small>{formatExhibitDate(item.published_at)}</small>
                <h3 translate="no">{item.title}</h3>
                <p translate="no">{item.excerpt}</p>
              </Link>
              <div className={s.actions}>
                <button aria-haspopup="dialog" onClick={() => setInspecting(item)}>Inspect →</button>
                <button aria-pressed={stamped} onClick={() => stamp(item.id)}><Stamp size={16}/>{stamped ? "Stamped" : "Stamp"}</button>
              </div>
            </article>;
          })}
        </div>
        {(page > 1 || hasNext) && <nav className={s.actions} aria-label="Catalog pages">
          {page > 1 && <Link href={wing(page-1)+"#colonnade"}>← Previous hall</Link>}
          {hasNext && <Link href={wing(page+1)+"#colonnade"}>Next hall →</Link>}
        </nav>}
        {inspecting && <Inspect title={exhibitCode(inspecting.id)} close={() => setInspecting(null)}>
          <div className={s.preview}>
            <CatalogPlate id={inspecting.id}/>
            <h2 translate="no">{inspecting.title}</h2>
            <p translate="no">{inspecting.excerpt}</p>
            <div className={s.actions}>
              <Link href={wing(page) + "&id=" + inspecting.id}>Full project →</Link>
              <button aria-pressed={pass.stamped.includes(inspecting.id)} onClick={() => stamp(inspecting.id)}>
                <Stamp size={16}/>{pass.stamped.includes(inspecting.id) ? "Stamped" : "Stamp visit"}
              </button>
            </div>
          </div>
        </Inspect>}
        <nav className={s.exits} aria-label="Explore next">
          <h2>Explore next</h2>
          <div className={s.chart}>
            <Link href="/members/contributions"><span>Open source</span></Link>
            <Link href="/academics/resources"><span>Library</span></Link>
            <Link href="/academics/mentorship"><span>Study hall</span></Link>
          </div>
        </nav>
      </section>
    </main>
  );
}

export function RotundaExhibit({ backHref, exhibit, shareSlot }: {
  backHref: string;
  exhibit: { id: number; title: string; body: string; url: string | null; published_at: string | null };
  shareSlot: ReactNode;
}) {
  const [night,toggle] = useMuseumLighting();
  const {pass, stamp} = usePass();
  const stamped = pass.stamped.includes(exhibit.id);
  return <main className={s.page} data-night={night}>
    <section className={s.detail}>
      <div className={s.architecture}><Atrium night={night}/></div>
      <Lighting night={night} toggle={toggle}/>
      <Link className={s.back} href={backHref}><ArrowLeft size={18}/> Gallery</Link>
      <CatalogPlate id={exhibit.id}/>
    </section>
    <article className={s.paper}>
      <small>{exhibitCode(exhibit.id)} · {formatExhibitDate(exhibit.published_at)}</small>
      <h1 translate="no">{exhibit.title}</h1>
      <p translate="no">{exhibit.body}</p>
      <div className={s.actions}>
        {exhibit.url && <a href={exhibit.url} target="_blank" rel="noopener noreferrer">Visit project <ArrowUpRight size={16}/></a>}
        <button onClick={() => stamp(exhibit.id)} aria-pressed={stamped}><Stamp size={16}/>{stamped ? "Stamped" : "Stamp visit"}</button>
      </div>
      {shareSlot}
    </article>
  </main>;
}
