"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, BookOpen, Coffee, Flame, Gamepad2, Hammer, Mail, MessagesSquare, RefreshCw, Users, X } from "lucide-react";
import { Rocker } from "@/components/ui/Rocker";
import { PlazaMap } from "./PlazaMap";
import { Passport } from "./Passport";
import { Conversations } from "./Conversations";
import { usePlaza } from "./usePlaza";
import s from "./Plaza.module.css";

const places = [
  ["cafe", "Ace Café", "General chat", Coffee],
  ["library", "Library", "Study discussions", BookOpen],
  ["arcade", "Arcade", "Games & hangouts", Gamepad2],
  ["workshop", "Workshop", "Build together", Hammer],
  ["board", "Bulletin Board", "Discussions", MessagesSquare],
  ["campfire", "Campfire", "Chat rooms", Flame],
  ["post", "Post Office", "Replies & mentions", Mail],
] as const;

function LanternSprite({ lit }: { lit: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden>
      <rect x="5" y="0" width="2" height="1" fill="#8fa8b2"/>
      <rect x="3" y="1" width="6" height="1" fill="#5f7f8a"/>
      <rect x="2" y="2" width="8" height="1" fill="#142634"/>
      <rect x="2" y="3" width="1" height="6" fill="#5f7f8a"/>
      <rect x="9" y="3" width="1" height="6" fill="#5f7f8a"/>
      <rect x="3" y="3" width="6" height="6" fill={lit ? "#ffda7b" : "#223846"}/>
      <rect x="4" y="4" width="4" height="4" fill={lit ? "#fff8c4" : "#385562"}/>
      {lit && <rect x="5" y="5" width="2" height="2" fill="#ffffff"/>}
      <rect x="2" y="9" width="8" height="1" fill="#8ff1bf"/>
      <rect x="3" y="10" width="6" height="1" fill="#5f7f8a"/>
      <rect x="4" y="11" width="4" height="1" fill="#142634"/>
    </svg>
  );
}

function QuietLampArt() {
  return (
    <svg width="56" height="36" viewBox="0 0 28 18" shapeRendering="crispEdges" aria-hidden>
      <rect x="0" y="16" width="28" height="2" fill="#527e70"/>
      <rect x="2" y="1" width="9" height="7" fill="#ffda7b" opacity=".28"/>
      <rect x="3" y="2" width="7" height="5" fill="#ffda7b" opacity=".38"/>
      <rect x="6" y="1" width="1" height="15" fill="#1a2b38"/>
      <rect x="4" y="2" width="5" height="1" fill="#1a2b38"/>
      <rect x="5" y="3" width="3" height="3" fill="#ffda7b"/>
      <rect x="6" y="4" width="1" height="1" fill="#fff8c4"/>
      <rect x="4" y="6" width="5" height="1" fill="#1a2b38"/>
      <rect x="4" y="15" width="5" height="1" fill="#1a2b38"/>
      <rect x="13" y="10" width="13" height="2" fill="#b5754b"/>
      <rect x="13" y="10" width="13" height="1" fill="#edbb74"/>
      <rect x="13" y="12" width="13" height="1" fill="#1a2b38"/>
      <rect x="12" y="13" width="15" height="1" fill="#b5754b"/>
      <rect x="14" y="14" width="1" height="2" fill="#1a2b38"/>
      <rect x="24" y="14" width="1" height="2" fill="#1a2b38"/>
      <rect x="19" y="15" width="2" height="1" fill="#527e70"/>
    </svg>
  );
}

export default function Plaza({ account, officer }: { account: string; officer: boolean }) {
  const [place, setPlace] = useState("");
  const [topic, setTopic] = useState(0);
  const [visible, setVisible] = useState(false);
  const [seated, sit] = useState(false);
  const [found, discover] = useState(false);
  const [accessory, equip] = useState(0);
  const [emote, show] = useState("");
  const [expanded, expand] = useState(false);
  const [busy, setBusy] = useState(false);
  const [presenceOpen, setPresenceOpen] = useState(false);
  const presenceRef = useRef<HTMLDetailsElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const timer = useRef<number>(0);
  const live = usePlaza(topic, visible, place === "post");
  const location = places.find(([id]) => id === place);
  const key = "access:plaza:ace:" + account;
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try { discover(localStorage.getItem(key) === "found"); } catch { /* Memory only. */ }
    });
    return () => { cancelAnimationFrame(id); clearTimeout(timer.current); };
  }, [key]);
  useEffect(() => {
    if (!presenceOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (presenceRef.current && !presenceRef.current.contains(event.target as Node)) {
        presenceRef.current.open = false;
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && presenceRef.current?.open) {
        presenceRef.current.open = false;
        presenceRef.current.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [presenceOpen]);
  function celebrate(text: string) {
    show(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => show(""), 3000);
  }
  function visit(id: string) {
    if (id === "bench") { sit(!seated); return; }
    setPlace(id);
    setTopic(0);
    panel.current?.showModal();
  }
  function navigate(id: number) {
    setTopic(id);
    panel.current?.scrollTo(0, 0);
  }
  return <main className={s.plaza}>
    <div className={s.shell}>
      <header className={s.header}>
        <div><span className={s.eyebrow}>Community</span><h1><span translate="no">ACCESS</span> Plaza</h1></div>
        <details className={s.presence} ref={presenceRef} onToggle={e => setPresenceOpen(e.currentTarget.open)}>
          <summary className={s.presenceTrigger}>
            <span
              className={s.presenceLed}
              data-state={!live.online ? "connecting" : visible ? "visible" : live.online.count > 0 ? "active" : "idle"}
              aria-hidden
            />
            <Users aria-hidden size={17}/>
            <span>{live.online ? `${live.online.count} visible` : "Connecting…"}</span>
            <span className={s.presenceCaret} aria-hidden/>
          </summary>
          <div className={s.presencePop}>
            <div className={s.presenceHead}>
              <span className={s.presenceEmblem} aria-hidden>
                <LanternSprite lit={visible}/>
              </span>
              <div className={s.presenceHeadText}>
                <span className={s.presenceTitle}>Town Register</span>
                <span className={s.presenceSub}>
                  {!live.online ? "Tuning in…" : visible ? "Lantern lit · visible" : "Browsing quietly"}
                </span>
              </div>
            </div>
            <div className={s.presenceBody}>
              <Rocker
                icon={<LanternSprite lit={visible}/>}
                label="Show my name & typing"
                stateLabels={["HIDDEN", "VISIBLE"]}
                checked={visible}
                onCheckedChange={setVisible}
              />
              <p className={s.presenceNote}>Off by default. Your posts always show your name.</p>
              <div className={s.presenceLedger}>
                <div className={s.presenceLedgerHead}>
                  <span>Sign-in book</span>
                  <span className={s.presenceStamp}>
                    {live.online ? `${live.online.count} signed in` : "Syncing"}
                  </span>
                </div>
                {!live.online ? (
                  <div className={s.presenceQuiet}>
                    <p>
                      <strong>Tuning in to the plaza…</strong>
                      <span>Checking who has their lantern lit.</span>
                    </p>
                  </div>
                ) : live.online.names.length === 0 ? (
                  <div className={s.presenceQuiet}>
                    <QuietLampArt/>
                    <p>
                      <strong>The square is quiet</strong>
                      <span>Others may still be browsing silently. Flip the switch above to sign in.</span>
                    </p>
                  </div>
                ) : (
                  <ul className={s.presenceList}>
                    {live.online.names.map(name => (
                      <li key={name} className={s.presenceMember}>
                        <span className={s.presenceMemberDot} aria-hidden/>
                        <span translate="no" className={s.presenceMemberName}>{name}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </details>
      </header>
      <div className={s.frame}>
        <PlazaMap onVisit={visit} seated={seated} accessory={accessory} emote={emote} found={found}
          onSecret={() => {
            discover(true);
            celebrate("★");
            try { localStorage.setItem(key, "found"); } catch { /* Memory only. */ }
          }}/>
      </div>
      <div className={s.caption}>
        <span>Choose a building or use the signs below.</span>
        <span role="status">{found ? "★ Ace found · Crown unlocked" : "☆ Find Ace to unlock a crown"}</span>
      </div>
      <nav className={s.signs} aria-label="Plaza destinations">
        {places.map(([id, title, subtitle, Icon]) => <button key={id} data-place={id} onClick={() => visit(id)}>
          <Icon size={25} aria-hidden/><strong>{title}</strong><small>{subtitle}</small>
        </button>)}
      </nav>
      <Passport account={account} found={found} seated={seated} onAccessory={equip} onEmote={celebrate} onSit={() => sit(!seated)}/>
      <p className={s.notice}>Names and posts are visible to signed-in DLSU users. People walking around the map are fictional.</p>
    </div>
    <dialog className={s.window} data-place={place} data-expanded={expanded} ref={panel}
      onCancel={e => { if (busy) e.preventDefault(); }}
      onClose={() => { setPlace(""); setTopic(0); expand(false); }}
      aria-label={location?.[1] || "Plaza"}>
      {location && <>
        <header className={s.bar}>
          {topic > 0 && <button aria-label="Back" disabled={busy} onClick={() => navigate(0)}><ArrowLeft/></button>}
          <h2>{location[1]}</h2>
          <button aria-label="Refresh" disabled={busy} onClick={live.refresh}><RefreshCw size={17}/></button>
          <button className={s.expand} aria-label={expanded ? "Restore window" : "Expand window"} onClick={() => expand(!expanded)}>{expanded ? "▣" : "□"}</button>
          <button aria-label="Close" disabled={busy} onClick={() => panel.current?.close()}><X/></button>
        </header>
        <Conversations key={place + topic} {...{ place, topic, officer, navigate, live, busy, setBusy }}/>
      </>}
    </dialog>
  </main>;
}
