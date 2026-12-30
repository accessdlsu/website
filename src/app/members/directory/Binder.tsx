"use client";

import { Select } from "@accessdlsu/ui";
import Link from "next/link";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { BookOpen, List, ScanLine, ChevronLeft, ChevronRight, RotateCw, X, Download } from "lucide-react";
import { ProfileCard } from "../ProfileCard";
import foil from "../ProfileCard.module.css";
import { CollectorRoom } from "./CollectorRoom";
import { exportCard } from "./exportCard";
import s from "./Binder.module.css";

const groups = ["All", "Members", "Officers", "Alumni"] as const;
export type Card = {
  group: Exclude<typeof groups[number], "All">;
  edition: ComponentProps<typeof ProfileCard>["edition"];
  name: string; detail: string; bio: string;
  mine?: boolean; batch?: string | null; linkedin?: string | null;
};

export default function Binder({ cards, year }: { cards: Card[]; year: string }) {
  const [group, setGroup] = useState<typeof groups[number]>("All");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [list, setList] = useState(false);
  const [offset, setOffset] = useState(0);
  const [columns, setColumns] = useState(1);
  const [rows, setRows] = useState(1);
  const [turning, setTurning] = useState<{ cards: Card[]; forward: boolean }>();
  const [selected, select] = useState<Card>();
  const [back, flip] = useState(false);
  const [error, setError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const book = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = book.current!;
    const observer = new ResizeObserver(() => {
      setColumns(Number(getComputedStyle(node).getPropertyValue("--columns")) || 1);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const mine = cards.find(c => c.mine);
  const subset = cards.filter(c => group === "All" || group === c.group);
  const field = (c: Card) => group === "Alumni" ? c.batch : c.edition;
  const options = [...new Set(subset.map(field).filter((value): value is string => !!value))].sort();
  const matches = subset.filter(c => (!filter || field(c) === filter) &&
    [c.name, c.detail, c.batch, c.edition].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  const perRow = list ? (columns === 1 ? 3 : 6) : columns;
  const size = perRow * rows;
  const pages = Math.ceil(matches.length / size);
  const current = Math.min(Math.floor(offset / size), Math.max(0, pages - 1));
  const visible = matches.slice(current * size, (current + 1) * size);

  function inspect(card: Card) {
    select(card);
    flip(false);
    setError(false);
    dialog.current?.showModal();
  }
  function turn(next: number) {
    if (next < 0 || next >= pages) return;
    if (!list && !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
        document.documentElement.dataset.motion !== "reduce") {
      setTurning({ cards: visible, forward: next > current });
    }
    book.current?.focus({ preventScroll: true });
    setOffset(next * size);
    if (book.current && book.current.getBoundingClientRect().top < 0) {
      book.current.scrollIntoView({ block: "start" });
    }
  }
  return (
    <main className={s.room}>
      <header className={s.hero}>
        <CollectorRoom />
        <div className={s.intro}>
          <span className={s.label}>★ ACCESS • {year}</span>
          <h1>Member<br/><em>Directory</em></h1>
          <nav aria-label="Member tools">
            {mine && <button onClick={() => inspect(mine)}>★ My card</button>}
            <Link href="/members#profile">Edit profile</Link>
            <Link href="/members">Dashboard</Link>
          </nav>
        </div>
      </header>
      <div className={s.wrap}>
        <div className={s.console}>
          <label className={s.scan}>
            <ScanLine aria-hidden />
            <input type="search" aria-label="Search cards" placeholder="Search name, program or role"
              value={search} onChange={e => { setSearch(e.target.value); setOffset(0); setTurning(undefined); }}/>
          </label>
          <Select
            className={s.picker}
            label={group === "Alumni" ? "Batch" : "Card edition"}
            value={filter}
            options={[
              { value: "", label: group === "Alumni" ? "All batches" : "All editions" },
              ...options.map(value => ({ value, label: value })),
            ]}
            onChange={value => { setFilter(value); setOffset(0); setTurning(undefined); }}
          />
          <Select
            className={s.picker}
            label="Cards per page"
            value={String(rows)}
            options={[1, 2].map(n => ({ value: String(n), label: perRow * n + " per page" }))}
            onChange={value => { setRows(Number(value)); setTurning(undefined); }}
          />
          <button aria-pressed={list} onClick={() => { setList(!list); setTurning(undefined); }}>
            {list ? <BookOpen aria-hidden/> : <List aria-hidden/>}{list ? "Binder" : "List"}
          </button>
        </div>
        <div className={s.tabs} role="group" aria-label="Card collection">
          {groups.map(g => <button key={g} aria-pressed={group === g}
            onClick={() => { setGroup(g); setFilter(""); setOffset(0); setTurning(undefined); }}>
            {g} <b>{g === "All" ? cards.length : cards.filter(c => c.group === g).length}</b>
          </button>)}
        </div>
        <section className={s.book} ref={book} tabIndex={-1} aria-label="Card binder" onKeyDown={e => {
          if (e.key === "ArrowRight") turn(current + 1);
          if (e.key === "ArrowLeft") turn(current - 1);
        }}>
          <div className={s.strip}>
            <h2>{group === "All" ? "Full collection" : group}</h2>
            <span role="status">{matches.length} {matches.length === 1 ? "card" : "cards"}</span>
            {pages > 1 && <div className={s.pager}>
              <button disabled={!current} aria-label="Previous page" onClick={() => turn(current - 1)}><ChevronLeft/></button>
              <span aria-live="polite">Page {current + 1} / {pages}</span>
              <button disabled={current + 1 >= pages} aria-label="Next page" onClick={() => turn(current + 1)}><ChevronRight/></button>
            </div>}
          </div>
          {visible.length ? <div className={s.paper}>
            {turning && <div key={current} inert className={foil.deck + " " + s.spread + " " + s.outgoing}
              data-forward={turning.forward} onAnimationEnd={e => { if (e.target === e.currentTarget) setTurning(undefined); }}>
              {turning.cards.map((c, i) => <div className={s.sleeve} key={i}>
                <ProfileCard edition={c.edition} name={c.name} detail={c.detail}/>
              </div>)}
            </div>}
            <div key={group + current + list + filter} className={list ? s.list : foil.deck + " " + s.spread}>
              {visible.map((c, i) => (
                <div className={s.sleeve} key={current * size + i}>
                  {list ? <><strong translate="no">{c.name}</strong><span>{c.edition}</span><span translate="no">{c.detail}</span></>
                    : <ProfileCard edition={c.edition} name={c.name} detail={c.detail}/>}
                  <button aria-label={"Inspect " + c.name + ", " + c.edition} onClick={() => inspect(c)} />
                </div>
              ))}
            </div>
          </div> : <div className={s.empty}>
            <BookOpen size={44} aria-hidden/>
            <p>{search || filter ? "No cards match your search." : "No cards shared here yet."}</p>
            {search || filter ? <button onClick={() => { setSearch(""); setFilter(""); setOffset(0); setTurning(undefined); }}>Clear filters</button>
              : <Link href="/members#profile">Edit my profile</Link>}
          </div>}
        </section>
        <p className={s.note}>ACCESS maintains the roster. Members can share their program and bio. <Link href="/members#profile">Manage profile visibility</Link></p>
      </div>
      <dialog ref={dialog} className={s.viewer} aria-label={selected?.name || "Card inspection"}
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        {selected && <div className={s.stage}>
          <div className={s.tilt} onPointerMove={e => {
            if (e.pointerType !== "mouse") return;
            const box = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty("--y", ((e.clientX - box.left) / box.width - .5) * 22 + "deg");
            e.currentTarget.style.setProperty("--x", (.5 - (e.clientY - box.top) / box.height) * 22 + "deg");
          }} onPointerLeave={e => e.currentTarget.removeAttribute("style")}>
            <div className={s.flip} data-back={back}>
              <div className={foil.deck + " " + s.front} inert={back}>
                <ProfileCard edition={selected.edition} name={selected.name} detail={selected.detail}/>
              </div>
              <div className={s.reverse} inert={!back}>
                <span className={s.label}>★ {selected.edition}</span>
                <h2 translate="no">{selected.name}</h2>
                <strong translate="no">{selected.detail}</strong>
                {selected.batch && <p>Batch {selected.batch}</p>}
                <p translate="no">{selected.bio || "No biography shared."}</p>
                {selected.linkedin && <a href={selected.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
              </div>
            </div>
          </div>
          <div className={s.actions}>
            <button onClick={() => flip(!back)}><RotateCw size={18}/>{back ? "Front" : "Flip card"}</button>
            {selected.mine && <button onClick={() => exportCard(dialog.current!, selected).catch(() => setError(true))}><Download size={18}/>PNG</button>}
            <button aria-label="Close card" onClick={() => dialog.current?.close()}><X/></button>
          </div>
          {error && <p role="alert">Could not export this card.</p>}
        </div>}
      </dialog>
    </main>
  );
}
