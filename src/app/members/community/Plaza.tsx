"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, BookOpen, Coffee, Flame, Gamepad2, Hammer, Mail, MessagesSquare, RefreshCw, Users, X } from "lucide-react";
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
        <details className={s.presence}>
          <summary><Users aria-hidden size={18}/>{live.online ? live.online.count + " visible" : "Connecting…"}</summary>
          <div>
            <label><input type="checkbox" checked={visible} onChange={e => setVisible(e.target.checked)}/>
              Show my name and typing activity</label>
            <p>Off by default. Your posts always show your name.</p>
            {live.online?.names.map(name => <span translate="no" key={name}>{name}</span>)}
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
