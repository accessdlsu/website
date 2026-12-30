"use client";

import { Tabs } from "@accessdlsu/ui";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Ace } from "@/components/site/Ace";
import type { rankings } from "./rankings";
import { Mountain } from "./Mountain";
import { Crest, GalleryWindows } from "./Relics";
import { SignIn } from "./Actions";
import s from "./Arena.module.css";

type Boards = ReturnType<typeof rankings>;
const ay = (year: number) => `AY ${year}–${year + 1}`;

export function Arena({ data, signedIn }: { data: Boards; signedIn: boolean }) {
  const [tab, setTab] = useState("season");
  const router = useRouter();
  const [snapshot, setSnapshot] = useState(data);
  const [previous, setPrevious] = useState(data);
  if (snapshot !== data) {
    setPrevious(snapshot.year === data.year ? snapshot : data);
    setSnapshot(data);
  }
  useEffect(() => {
    const refresh = () => { if (!document.hidden) router.refresh(); };
    const timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  const key = tab === "all" ? "lifetime" : "current";
  const players = data[key];
  const oldRanks = new Map(previous[key].map(p => [p.name, p.rank]));
  const changed = previous.current[0]?.name !== data.current[0]?.name;
  const rows = tab === "mine" ? players.filter(p => p.mine) : players;

  return <>
    <header className={s.sky}>
      <Crest kind="crown" />
      <span className={s.label}>Competitions &amp; challenges</span>
      <h1>King of the Hill</h1>
      <p>Take on quests, earn badges and climb to the summit.</p>
      <nav>
        <a href="#quests">Quest board</a>
        <a href="#ranks">Leaderboard</a>
        <a href="#hall">Hall of Fame</a>
      </nav>
      <strong>{key === "current" ? ay(data.year) : "All time"}</strong>
      {players[0] && <div className={s.winner} translate="no">{players[0].name} · {players[0].points} pts</div>}
    </header>
    <Mountain players={players.slice(0, 12)} />
    <div role="status">
      {changed && data.current[0] && <div className={s.party} key={data.current[0].name}>
        New champion · {data.current[0].name}
        {Array.from({length: 48}, (_,i) =>
          <i aria-hidden key={i} style={{left: i*2.1+"%", animationDelay: (i*7%13)/10+"s"}} />)}
      </div>}
    </div>
    <section className={s.ranks} id="ranks">
      <div className={s.wrap}>
        <Crest kind="compass" />
        <h2>Leaderboard</h2>
        <div className={s.console}>
          <Tabs className={s.tabs} value={tab} onChange={setTab} tabs={[
            {id:"season",label:"Current AY"}, {id:"all",label:"All time"}, {id:"mine",label:"My rank"},
          ]} />
          <p className={s.rules}>{key === "current" && ay(data.year) + " · "}<span>Earlier scores win ties. Seasons start September 1, Manila time.</span></p>
          <ol className={s.list}>
            {rows.map(p => {
              const delta = (oldRanks.get(p.name) ?? p.rank) - p.rank;
              return <li key={p.name} data-mine={p.mine} data-rank={p.rank}>
                <strong>#{p.rank} {delta !== 0 && <small>{delta > 0 ? "▲" : "▼"}{Math.abs(delta)}</small>}</strong>
                <div className={s.portrait}><Ace index={p.avatar} /></div>
                <div><b translate="no">{p.name}</b>{p.mine && <em> · You</em>}
                  <small>{p.badges.length} <span>completed</span></small>
                  <div>{p.badges.map((badge,i) => <span className={s.badge} key={i}>✦ {badge}</span>)}</div>
                </div>
                <strong className={s.score}>{p.points} pts</strong>
              </li>;
            })}
          </ol>
          {!rows.length && <div className={s.empty}>
            <div className={s.scout}><Ace index={5}/></div>
            {(tab === "mine" && !signedIn ? <SignIn /> :
            <p>{tab === "mine" ? "Earn your first approved score to join this season." : "The summit awaits its first champion."}</p>)}
            {(tab !== "mine" || signedIn) && <a className={s.trailSign} href="#quests">
              <svg className={s.map} aria-hidden="true" viewBox="0 0 32 30" shapeRendering="crispEdges">
                <path fill="#331f28" d="M0 6h4V4h4V2h5v2h5v2h3V4h4V2h6v22h-5v2h-5v2h-5v-2h-5v-2H8v2H4v2H0z"/>
                <path fill="#ffdf8b" d="M2 8l9-4 9 4 9-4v18l-9 4-9-4-9 4z"/>
                <path fill="#d79651" d="M11 4l9 4v18l-9-4z"/>
                <path fill="#fff3c4" d="M2 8l9-4v3l-9 4zm18 0 9-4v3l-9 4z"/>
                <path fill="#308964" d="M3 17l4-7 4 7zm16 6 4-7 4 5z"/>
                <path stroke="#713e32" strokeWidth="1.5" strokeDasharray="2 2" fill="none" d="M5 22h9v-9h7"/>
                <path stroke="#cd3f32" strokeWidth="2.5" d="M21 10l6 6m0-6-6 6"/>
              </svg>
              <span>Explore quests</span>
              <svg className={s.marker} aria-hidden="true" viewBox="0 0 18 32" shapeRendering="crispEdges">
                <path fill="#14222c" d="M0 0h18v25h-3v3h-3v3H6v-3H3v-3H0z"/>
                <path fill="#077365" d="M2 2h14v21h-3v3h-3v3H8v-3H5v-3H2z"/>
                <path fill="#86f6bf" d="M2 2h14v2H2z"/>
                <path fill="#fff3ad" d="M7 9h4v7h3v-2h2v4h-3v3h-2v2H7v-2H5v-3H2v-4h2v2h3z"/>
                <path fill="#ffcf63" d="M7 2h4v4H7z"/>
              </svg>
            </a>}
          </div>}
        </div>
      </div>
    </section>
    <section className={s.shrine} id="hall">
      <GalleryWindows />
      <div className={s.wrap}>
        <Crest kind="cup" />
        <h2>Hall of Fame</h2>
        <div className={s.hall}>
          {data.history.map(p => <article key={p.year}>
            <strong>{ay(p.year)}</strong><div className={s.champion}><Ace index={p.avatar}/></div>
            <b translate="no">{p.name}</b>{p.points} pts
          </article>)}
          {!data.history.length && <div className={s.vacant}>
            <div className={s.plinth} aria-hidden><Crest kind="crown" /></div>
            <p>Season champions appear here after the academic year ends.</p></div>}
        </div>
      </div>
    </section>
  </>;
}
