"use client";

import { ProfileCard } from "../ProfileCard";
import collection from "../ProfileCard.module.css";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Select } from "@accessdlsu/ui";
import { PixelSearch } from "@/components/site/PixelSearch";
import { QuestIcon } from "@/components/site/QuestIcon";
import type { Graduate } from "@/lib/alumni";
import s from "./directory.module.css";

const tabs = ["Discover", "Directory", "Companies", "Batches"] as const;
type Tab = typeof tabs[number];

function Avatar({ person }: { person: Graduate }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={s.avatar} translate="no" aria-hidden>
      {person.photo && !failed
        ? <Image unoptimized src={person.photo} width={96} height={96} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
        : person.name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("").toUpperCase()}
    </span>
  );
}

function Profile({ person, expand }: { person: Graduate; expand?: () => void }) {
  if (expand) return (
    <ProfileCard edition={person.honorary ? "Honorary Alumni" : "Alumni"} name={person.name} detail={[person.role, person.company].filter(Boolean).join(" · ")}
      portrait={person.photo ? <Avatar person={person} /> : undefined}>
      <div className={s.tags}>
        {person.batch && <span translate="no">{person.batch}</span>}
        {person.mentor && <span className={s.mentor}>Open to mentoring</span>}
        {person.industry && <span translate="no">{person.industry}</span>}
        {person.skills.slice(0, 3).map(skill => <span key={skill} translate="no">{skill}</span>)}
        {person.skills.length > 3 && <span>+{person.skills.length - 3}</span>}
      </div>
      {person.bio && <p translate="no" className={s.excerpt}>{person.bio}</p>}
      <div className={s.actions}>
        <button onClick={expand}>View profile</button>
        {person.linkedin && <a href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
      </div>
    </ProfileCard>
  );
  return (
    <article className={s.card} data-color={person.id % 3}>
      <div className={s.cover}><Avatar person={person} /></div>
      <div className={s.body}>
        <div className={s.tags}>
          {person.batch && <span translate="no">{person.batch}</span>}
          {person.mentor && <span className={s.mentor}>Open to mentoring</span>}
        </div>
        {person.honorary && <strong>Honorary Alumni</strong>}
        <h3 id="graduate-name" translate="no">{person.name}</h3>
        {(person.role || person.company) && <strong translate="no">{[person.role, person.company].filter(Boolean).join(" · ")}</strong>}
        {person.industry && <p translate="no">{person.industry}</p>}
        {person.bio && <p translate="no">{person.bio}</p>}
        {!!person.skills.length && <div className={s.tags} translate="no">
          {person.skills.map(skill => <span key={skill}>{skill}</span>)}
        </div>}
        {[["Career timeline", person.career], ["ACCESS positions", person.positions]].map(([title, text]) =>
          text && <section key={title}><h4>{title}</h4>
            <ol translate="no">{text.split("\n").filter(line => line.trim()).map((line, i) => <li key={i}>{line}</li>)}</ol>
          </section>)}
        <div className={s.actions}>
          {person.linkedin && <a href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
        </div>
      </div>
    </article>
  );
}

function options(values: string[], label: string) {
  return [{ value: "", label }, ...values.map(value => ({ value, label: value }))];
}

export default function Directory({ people }: { people: Graduate[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Graduate>();
  const [tab, setTab] = useState<Tab>("Discover");
  const [query, search] = useState("");
  const [batch, setBatch] = useState("");
  const [industry, setIndustry] = useState("");
  const distinct = (key: "batch" | "company" | "industry") =>
    [...new Set(people.flatMap(person => person[key] ? [person[key]] : []))];
  const batches = distinct("batch");
  const industries = distinct("industry").sort();
  const words = query.trim().toLowerCase().split(/\s+/);
  const results = people.filter(person => {
    if (batch && person.batch !== batch || industry && person.industry !== industry) return false;
    const text = [person.name, person.company, person.role, person.batch, person.industry, ...person.skills].join(" ").toLowerCase();
    return words.every(word => text.includes(word));
  });
  const highlight = tab === "Discover" && !query && !batch && !industry;
  const featured = results.filter(person => person.spotlight);
  const group = tab === "Companies" ? "company" : tab === "Batches" ? "batch" : null;
  const groups = new Map<string, Graduate[]>();
  for (const person of results) {
    const key = group ? person[group] : "";
    if (key === null || (group && !key)) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(person);
  }
  const cards = (list: Graduate[]) => <div className={collection.deck}>{list.map(person =>
    <Profile key={person.id} person={person} expand={() => {
      setSelected(person);
      dialog.current?.showModal();
    }} />)}</div>;

  return (
    <main className={s.page}>
      <div className={s.wrap}>
        <header className={s.hero}>
          <div translate="no">ACCESS / DLSU</div>
          <h1>Alumni Network</h1>
          <p>Find graduates by batch, company or industry.</p>
        </header>
        <dl className={s.stats}>
          {([["Alumni", people.length], ["Companies", distinct("company").length], ["Batches", batches.length]] as const)
            .map(([label, count]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}
        </dl>
        <nav className={s.tabs} aria-label="Alumni Network">
          {tabs.map(label => <button key={label} aria-pressed={label === tab} onClick={() => setTab(label)}>{label}</button>)}
        </nav>
        <div className={s.toolbar}>
          <PixelSearch value={query} onChange={search} count={group ? [...groups.values()].flat().length : results.length}
            placeholder="Search by name, role or company" />
          <Select label="Batch" value={batch} onChange={setBatch} options={options(batches, "All batches")} />
          <Select label="Industry" value={industry} onChange={setIndustry} options={options(industries, "All industries")} />
        </div>
        {!people.length ? <section className={s.empty}>
          <QuestIcon href="/members/alumni" />
          <h2>No alumni spotlights are published yet.</h2>
          <p>Explore past ACCESS teams in the officer archives.</p>
          <Link href="/about-us/21st-archives#credits">Officer archives</Link>
        </section> : !groups.size ? <section className={s.empty} role="status">
          <h2>No alumni match these filters.</h2>
          <button onClick={() => { search(""); setIndustry(""); setBatch(""); setTab("Directory"); }}>Clear filters</button>
        </section> : highlight ? <>
          <h2>Graduate spotlights</h2>
          {cards((featured.length ? featured : results).slice(0, 6))}
          <button className={s.more} onClick={() => setTab("Directory")}>View all alumni</button>
        </> : group ? [...groups].sort(([a], [b]) => group === "company" ? a.localeCompare(b) : b.localeCompare(a, undefined, { numeric: true }))
          .map(([name, list]) => <details className={s.group} key={group + name}>
            <summary translate="no">{name} <span>{list.length}</span></summary>{cards(list)}
          </details>) : cards(results)}
        <nav className={s.links} aria-label="Community links">
          <Link href="/members/directory">Member directory</Link>
          <Link href="/members/community">Community discussions</Link>
          {!!people.length && <Link href="/about-us/21st-archives#credits">Officer archives</Link>}
        </nav>
        <dialog ref={dialog} className={s.dialog} aria-labelledby="graduate-name" onClose={() => setSelected(undefined)}
          onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
          {selected && <Profile person={selected} />}
        </dialog>
      </div>
    </main>
  );
}
