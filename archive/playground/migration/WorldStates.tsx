"use client";

import { useId, useState } from "react";
import { EmptyStateCard } from "@accessdlsu/ui";
import { PixelSearch } from "./PixelSearch";
import s from "./WorldStates.module.css";

export function ArchiveSearch({ courses }: { courses: string[] }) {
  const inputId = useId();
  const [filter, setFilter] = useState("CPE 320");
  const matches = courses.filter(row => row.toLowerCase().includes(filter.trim().toLowerCase()));
  return (
    <div className={s.archive}>
      <PixelSearch id={inputId} value={filter} onChange={setFilter} count={matches.length}
        placeholder="Search the reviewer archive" />
      {matches.length ? (
        <ul className={s.files}>
          {matches.map(row => <li key={row}>{row}</li>)}
        </ul>
      ) : (
        <div className={s.vault}>
          <svg width="88" height="64" viewBox="0 0 44 32" shapeRendering="crispEdges" aria-hidden>
            <path fill="#271b1d" d="M6 3h32v2h2v12h2v12H2V17h2V5h2z"/>
            <path fill="#ae512c" d="M6 5h32v10H6zM4 19h36v8H4z"/>
            <path fill="#53291c" d="M8 7h28v7H8zM5 15h34v3H5z"/>
            <path fill="#ffd263" d="M6 5h32v2H6zm0 2h2v8H6zm30 0h2v8h-2zM7 19h3v8H7zm27 0h3v8h-3zm-15 0h6v6h-6z"/>
            <path fill="#37202b" d="M21 20h2v3h-2z"/>
            <path className={s.question} fill="#fff6bf" d="M19 1h6v1h2v5h-2v2h-2v2h-3V7h2V6h2V4h-4v2h-3V2h2zm1 12h3v2h-3z"/>
          </svg>
          <EmptyStateCard className={s.empty} title="No matching reviewers"
            description="Try CPE 313 for Computer Networks or clear the search to see all courses."
            actionLabel="Clear filter" onAction={() => {
              setFilter("");
              document.getElementById(inputId)?.focus();
            }} />
        </div>
      )}
    </div>
  );
}

export function ErrorStateSpecimen() {
  const [fixed, setFixed] = useState(false);
  return (
    <div className={s.console} data-fixed={fixed}>
      <div className={s.consoleTop}>
        <span>ACE-08</span><span>{fixed ? "ONLINE" : "ERR 0x4E1"}</span>
      </div>
      <div className={s.screen}>
        <svg viewBox="0 0 88 38" width="220" shapeRendering="crispEdges" aria-hidden>
          <path fill="#506776" d="M0 22h31v4H0zm54 0h34v4H54z"/>
          <g className={s.plug}>
            <path fill="#6bb8d4" d="M8 22h22v-4h6v12h-6v-4H8z"/>
            <path fill="#e1f7ec" d="M36 18h5v2h6v9H36z"/>
            <path fill="#b87534" d="M40 21h7v1h-7zm0 3h7v1h-7zm0 3h7v1h-7z"/>
          </g>
          <path fill="#8d9eae" d="M54 15h15v17H54z"/>
          <path fill="#151a25" d="M54 19h10v10H54z"/>
          <path fill="currentColor" d="M66 17h2v4h-2zm0 9h2v4h-2z"/>
          {fixed ? <path className={s.packet} fill="#bcff74" d="M0 22h6v4H0z"/> : (
            <g className={s.bug}>
              <path fill="#f86154" d="M38 1h2v2h2v2h4V3h2V1h2v2h-2v2h2v2h2v2h2v5h-2v-3h-2v4h-2v-2h-8v2h-2v-4h-2v3h-2V9h2V7h2V5h2V3h-2z"/>
              <path fill="#250f20" d="M39 8h3v2h-3zm7 0h3v2h-3z"/>
              <path fill="#ffcf66" d="M47 17h4l-2 4h3l-7 7 2-5h-3z"/>
            </g>
          )}
        </svg>
        <div role="status">
          <h4>{fixed ? "Link restored!" : "Packet lost!"}</h4>
          <p>{fixed ? "Ace is back online. The archive is ready." : "A bug pulled the cable. Reconnect Ace to the reviewer archive."}</p>
        </div>
      </div>
      <div className={s.consoleBottom}>
        <span className={s.dpad} aria-hidden />
        <button className={s.key} type="button" onClick={() => setFixed(!fixed)}>
          {fixed ? "Replay error" : "Reconnect"}
        </button>
        <span aria-hidden className={s.speaker} />
      </div>
    </div>
  );
}
