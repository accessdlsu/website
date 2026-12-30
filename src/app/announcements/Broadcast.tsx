"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { DatePicker, Select } from "@accessdlsu/ui";
import { Ace } from "@/components/site/Ace";
import { channels, Post, useAnnouncements } from "@/components/site/Announcements";
import { useLanguage } from "@/components/site/Language";
import type { Announcement } from "@/lib/announcements";
import { Antenna, KeyIcon, Radio, TapeStack } from "./StudioArt";
import { Station } from "./Station";
import s from "./Broadcast.module.css";

const dateKey = (post: Announcement) => new Date((post.starts_at + 28800) * 1000).toISOString().slice(0,10);
function yearOf(post: Announcement) {
  const [year, month] = dateKey(post).split("-").map(Number);
  const start = month < 9 ? year - 1 : year;
  return `${start}–${start+1}`;
}

function Countdown({ time }: {time:number}) {
  const [now,setNow] = useState(() => Math.floor(Date.now()/1000));
  useEffect(() => {
    const timer = setInterval(() => setNow(Math.floor(Date.now()/1000)),1000);
    return () => clearInterval(timer);
  },[]);
  const delta = time-now;
  if (delta <= 0) return null;
  const clock = [Math.floor(delta/3600)%24,Math.floor(delta/60)%60,delta%60]
    .map(n => String(n).padStart(2,"0")).join(":");
  return <time className={s.count} dateTime={new Date(time*1000).toISOString()}>
    <span>Starts in</span> {Math.floor(delta/86400)}d {clock}
  </time>;
}

function Television({ posts, status, fil, reset }: {
  posts: Announcement[]; status: string; fil: boolean; reset: () => void;
}) {
  const [selection, tune] = useState<number>();
  const index = Math.max(0,posts.findIndex(p => p.id === selection));
  const post = posts[index];
  const urgent = post?.kind === "urgent";
  function step(direction: number) {
    tune(posts[(index + direction + posts.length) % posts.length].id);
  }
  return <section id="studio" className={s.studio} data-urgent={urgent}>
    <Antenna />
    <div className={s.tv}>
      <div className={s.glass}>
        <div className={s.signal} aria-hidden translate="no">
          <span>CH {String(index + 1).padStart(2,"0")}</span>
          <i/><i/><i/><i/><i/><i/>
        </div>
        <div className={s.anchor} aria-hidden>
          <div className={s.globe}/>
          <Ace index={urgent ? 7 : 2}/>
          <div className={s.desk} translate="no">ACCESS</div>
        </div>
        <div className={s.headline} aria-live="polite">
          <span className={s.live}>{post ? urgent ? "Breaking news" : post.featured ? "Featured" : "Latest" : "Standby"}</span>
          {post ? <>
            <h2 translate="no">{post.title}</h2>
            <p translate="no">{post.message}</p>
            {post.kind==="event" && !!post.event_at && <Countdown time={post.event_at}/>}
            <a href={`#broadcast-${post.id}`} onClick={()=>flushSync(reset)}><KeyIcon name="play"/>{fil ? "Basahin ang anunsyo" : "Read announcement"} ↓</a>
          </> : <h2 role="status">{status}</h2>}
        </div>
      </div>
      <div className={s.panel}>
        {posts.length > 1 ? <>
          <button aria-label="Next broadcast" onClick={()=>step(1)}>▲</button>
          <button aria-label="Previous broadcast" onClick={()=>step(-1)}>▼</button>
        </> : <><i/><i/></>}
        <b/><span/>
      </div>
    </div>
    <div className={s.table} aria-hidden>
      <div className={s.deck}><i/><i/><i/><i/><i/><i/><i/><i/></div>
    </div>
  </section>;
}

function Newswire({ posts }: {posts:Announcement[]}) {
  const headlines = posts.length ? posts.slice(0,8).map(post=>post.title) : ["ACCESS", "DLSU", "Computer Engineering"];
  return <div className={s.ticker}>
    <strong translate="no"><i/>ACCESS NEWS</strong>
    <div className={s.track} style={{animationDuration: Math.max(24,headlines.join("").length/7)+"s"}}>
      {[0,1].map(copy=><div key={copy} aria-hidden={!!copy} translate="no">
        {headlines.map((title,i)=><span key={i}>{title}</span>)}
      </div>)}
    </div>
  </div>;
}

type Marks = Record<string,number>;
const storage = "access:broadcast:marks";

export function Broadcast() {
  const active = useAnnouncements(false);
  const archive = useAnnouncements(false,true);
  const language = useLanguage();
  const fil = language === "fil";
  const [night,setNight] = useState(true);
  const [query,setQuery] = useState("");
  const [kind,setKind] = useState("");
  const [date,setDate] = useState<Date | null>(null);
  // Compare the selected calendar day with the publication day in Manila.
  const day = date && [date.getFullYear(), date.getMonth()+1, date.getDate()]
    .map(n=>String(n).padStart(2,"0")).join("-");
  const [year,setYear] = useState("");
  const [saved,setSaved] = useState(false);
  const [marks,setMarks] = useState<Marks>(() => {
    if (typeof window === "undefined") return {};
    try {
      const data = JSON.parse(localStorage.getItem(storage) || "{}");
      return data && typeof data==="object" ? data : {};
    } catch { return {}; }
  });
  useEffect(() => {
    function update() {
      const hour = new Date(Date.now()+28800000).getUTCHours();
      setNight(hour<6 || hour>=18);
    }
    update();
    const timer = setInterval(update,60000);
    return () => clearInterval(timer);
  },[]);
  function mark(post: Announcement, bookmark=false) {
    const key = (bookmark ? "save" : "read")+post.id;
    const value = bookmark ? 1 : post.revision;
    const next = {...marks,[key]:marks[key]===value ? 0 : value};
    setMarks(next);
    try { localStorage.setItem(storage,JSON.stringify(next)); } catch { /* Session only. */ }
  }
  function controls(post: Announcement) {
    const read = marks["read"+post.id]===post.revision;
    const pinned = !!marks["save"+post.id];
    return <div className={s.actions}>
      {!read && <span>{fil?"Bago":"Unread"}</span>}
      <button onClick={()=>mark(post)}><KeyIcon name="mail"/>{read ? "Mark unread" : "Mark read"}</button>
      <button aria-pressed={pinned} onClick={()=>mark(post,true)}><KeyIcon name="save"/>{pinned ? "Saved" : "Save"}</button>
    </div>;
  }
  const posts = active.posts ?? [];
  const tapes = archive.posts ?? [];
  const weight = (post: Announcement) => post.kind === "urgent" ? 2 : post.featured ? 1 : 0;
  const lineUp = [...posts].sort((a,b) => weight(b) - weight(a));
  const years = [...new Set([...posts,...tapes].map(yearOf))].sort().reverse();
  const matches = (p:Announcement) => (!kind || p.kind===kind) && (!day || dateKey(p)===day) &&
    (!year || yearOf(p)===year) && (!saved || marks["save"+p.id]) &&
    (p.title+" "+p.message).toLowerCase().includes(query.trim().toLowerCase());
  const visible = lineUp.filter(matches);
  const recordings = tapes.filter(matches);
  const shelves = years.map(ay=>({ay,items:recordings.filter(p=>yearOf(p)===ay)})).filter(row=>row.items.length);
  const filtered = !!(kind || query || day || year || saved);
  const status = active.failed ? (fil?"Hindi makuha ang mga anunsyo. Susubukang muli.":"Announcements are unavailable. Retrying shortly.")
    : !active.posts ? (fil?"Kinukuha ang mga anunsyo…":"Loading announcements…")
    : fil?"Walang anunsyo sa ngayon.":"No current announcements.";
  function reset() { setQuery(""); setDate(null); setYear(""); setKind(""); setSaved(false); }
  return <main className={s.page} lang={language} data-night={night}>
    <header className={s.sky}>
      <div className={s.mast}>
        <div className={s.ident} translate="no">
          <span>ACCESS</span><strong>NEWS</strong>
          <div className={s.meter} aria-hidden>
            {[3,5,2,6,4,7,3,5,2,4,6,3,7,5,2,4].map((level,i)=>
              <i key={i} style={{height:level*4,animationDelay:-i*.17+"s"}}/>)}
          </div>
        </div>
        <h1>{fil?"Mga Anunsyo":"Announcements"}</h1>
        <p>{fil?"Mga paalala at balita mula sa mga opisyal ng ACCESS.":"Event reminders and updates from ACCESS officers."}</p>
        <nav>
          <a href="#bulletin"><KeyIcon name="bulletin"/>Bulletin</a>
          <a href="#archives"><KeyIcon name="archive"/>Archives</a>
        </nav>
        <div className={s.monitor} aria-hidden>
          <Station night={night}/>
          <span translate="no">CAM 02</span>
        </div>
      </div>
      <Television posts={lineUp} status={status} fil={fil} reset={reset}/>
    </header>
    <Newswire posts={lineUp}/>
    <section className={s.bulletin} id="bulletin">
      <Radio />
      <h2>{fil?"Mga kasalukuyang anunsyo":"Announcement bulletin"}</h2>
      <div className={s.receiver}>
        <div className={s.brand} aria-hidden translate="no"><i/>ACCESS FM<i/></div>
        <div className={s.dial} aria-hidden>
          <span translate="no">FM</span>
          <div className={s.scale}>
            <div>{[88,91,94,97,100,103,106].map(n=><b key={n}>{n}</b>)}</div><i style={{left:(Object.keys(channels).indexOf(kind)+1)*15+5+"%"}}/></div>
          <span translate="no">MHz</span>
        </div>
        <div className={s.presets}>
          {["",...Object.keys(channels)].map((k,i)=><button key={k} aria-pressed={kind===k} onClick={()=>setKind(k)}>
            <span aria-hidden>0{i+1}</span>
            {k ? channels[k as Announcement["kind"]][fil?1:0] : fil?"Lahat":"All"}
          </button>)}
        </div>
        <div className={s.filters}>
          <label className={s.search}>Search<KeyIcon name="search"/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search broadcasts"/></label>
          <DatePicker className={s.calendar} label="Publication date" placeholder="Any date" value={date} onChange={setDate}/>
          <Select className={s.year} placeholder="All years" label="Academic year" value={year} onChange={setYear} options={[{value:"",label:"All years"},...years.map(value=>({value,label:value}))]}/>
          <button aria-pressed={saved} onClick={()=>setSaved(!saved)}><KeyIcon name="save"/>Bookmarks</button>
          <button onClick={reset}><KeyIcon name="reset"/>Reset</button>
        </div>
      </div>
      <div className={s.feed}>
        {visible.map(p=>
          <Post key={p.id} post={p}>
            {p.kind==="event" && !!p.event_at && <Countdown time={p.event_at}/>}
            {controls(p)}
          </Post>)}
        {!visible.length && <p className={s.empty} role="status"><Ace index={1}/>{filtered && active.posts && !active.failed ? "No matching announcements." : status}</p>}
      </div>
    </section>
    <section className={s.archive} id="archives">
      <TapeStack />
      <h2>Broadcast archives</h2>
      <div className={s.library}>
      {shelves.map(({ay,items})=><div className={s.shelf} key={ay}>
        <h3>AY {ay}</h3>
        {items.map(p=><details key={p.id}>
          <summary><span translate="no">{p.title}</span><time>{dateKey(p)}</time></summary>
          <Post post={p}>{controls(p)}</Post>
        </details>)}
      </div>)}
      {!shelves.length && <p className={s.empty} role="status">{archive.failed?"Archive unavailable. Retrying shortly.":!archive.posts?"Loading archives…":filtered?"No matching recordings.":"Expired broadcasts will appear here."}</p>}
      </div>
    </section>
  </main>;
}
