import styles from "./ace.module.css";
import { explorers } from "./Explorers";
import { legends } from "./Legends";
import { tech } from "./Tech";
import { chinese } from "./Chinese";
import { filipino } from "./Filipino";

const worlds = [
  ["OG Ace", "#079665", "#055439"],
  ["Trivia Bytes", "#079665", "#782735"],
  ["CpE Ace", "#078c63", "#784627"],
  ["Byte 2026", "#098a61", "#f08116"],
  ["Reviewer Ace", "#098b62", "#492c24"],
  ["Frost Mage", "#5ed6df", "#4546ab"],
  ["Orbit Ace", "#ba89ee", "#473178"],
  ["Magma Miner", "#f27839", "#573039"],
  ...legends,
  ...tech,
  ...explorers,
  ...chinese,
  ...filipino,
] as const;

export const aceNames = worlds.map(([name]) => name);

export function Ace({ index, headOnly = false }: { index: number; headOnly?: boolean }) {
  const [, skin, suit, outfit] = worlds[index];
  return (
    <svg width="72" height={headOnly ? 72 : 84} viewBox={headOnly ? "4 0 16 16" : "0 0 24 28"}
      overflow={headOnly ? "hidden" : undefined} shapeRendering="crispEdges" aria-hidden>
      <path fill="#101c26" d="M10 2h4v1h2v2h1v2h1v3h1v3h2v2h1v2h1v6h-3v-1h-1v2h2v3h-9v-4h-1v4H3v-3h2v-2H4v1H1v-6h1v-2h1v-2h2v-3h1V7h1V5h1V3h2z"/>
      <path fill={skin} d="M10 3h4v1h2v3h1v3h1v4h2v2h1v2h1v4h-1v-2h-3v5h2v1h-7v-4h-3v4H4v-1h2v-5H3v2H2v-4h1v-2h1v-2h2v-4h1V7h1V5h1V4h1z"/>
      <path fill="#fff" opacity=".25" d="M9 5h1V4h3v1h-3v2H9zM7 9h1v3H7z"/>
      <path fill="#000" opacity=".2" d="M16 7h1v3h1v4h-2zm1 13h1v5h2v1h-7v-1h4zM6 23h1v2H6z"/>
      <g className={styles.eye}>
        <path fill="#112036" d="M10 5h4v1h1v5h-1v1h-4v-1H9V6h1z"/>
        <path fill="white" d="M10 6h4v5h-4z"/>
        <path fill="#2871bb" d="M11 6h3v4h-3z"/>
        <path fill="#10182b" d="M11 7h2v3h-2z"/>
        <path fill="white" d="M12 6h1v1h-1z"/>
      </g>
      <path fill="#142431" d="M8 12h1v1h6v-1h1v1h-1v1H9v-1H8z"/>
      <path fill="#fff" d="M11 13h2v1h-2z"/>
      {index === 0 ? <path fill={suit} fillRule="evenodd" d="M11 16h2v2h1v2h1v1H9v-1h1v-2h1zm0 3v1h2v-1z"/> : <>
        <path fill={index === 1 || index === 2 ? "#fff6e6" : suit} d="M5 14h3v1h8v-1h3v1h1v3h-2v4h-2v1H8v-1H6v-4H4v-3h1z"/>
        {index === 1 && <>
          <path fill={suit} d="M6 14h12v1h-5v1h1v1h-2v-1h-1v1H9v-1h1v-1H6z"/>
          <path fill="#393124" d="M10 17h1v5h-1zm2 1h1v1h-1zm2 0h1v1h-1zm-2 2h1v1h-1zm2 0h1v1h-1z"/>
        </>}
        {index === 2 && <>
          <path fill="#969da2" d="M5 16h14v1H5zm1 3h12v1H6zm1 3h10v1H7z"/>
          <path fill={suit} d="M6 23h4v2H6zm7 0h5v2h-5z"/>
        </>}
        {index === 3 && <path fill="#fff1d8" d="M9 16h6v5H9zM2 18h2v3H2zm18 0h2v3h-2zM4 25h6v1H4zm9 0h7v1h-7z"/>}
        {index === 4 && <>
          <path fill="#252723" d="M5 14h3v1h2v1h2v1h-2v2H8v2H6v4H4V15h1zm14 0h-3v1h-2v1h-2v1h2v2h2v2h2v3h2v-9h-1z"/>
          <path fill="#ffcf67" d="M11 16h2v2h-2z"/>
        </>}
        {index === 5 && <>
          <path fill="#5843ad" d="M6 6h2V4h2V2h3V1h5v2h-3v2h2v1h2v1H6z"/>
          <path fill="#d0ffff" d="M7 5h10v1H7zm4 11h2v2h2v1h-2v2h-2v-2H9v-1h2z"/>
        </>}
        {index === 6 && <>
          <path fill="#dcd8ff" d="M8 2h8v1h2v3h1v5h-1V7h-1V5h-1V4H8v1H7v2H6v4H5V6h1V3h2zM6 14h12v2H6zm2 3h8v4H8z"/>
          <path fill="#de5684" d="M10 18h2v2h-2z"/><path fill="#36cabc" d="M13 18h2v2h-2z"/>
        </>}
        {index === 7 && <>
          <path fill="#ffae32" d="M6 6h1V4h2V2h6v2h2v2h1v1H6zm2 9h2v7H8zm6 0h2v7h-2z"/>
          <path fill="#fff6ae" d="M11 3h2v3h-2zM6 19h12v1H6z"/>
        </>}
        {outfit}
      </>}
    </svg>
  );
}

export function AceWorlds() {
  return <div className={styles.worlds}>{worlds.map(([name], index) => (
    <figure key={name} className={styles.island}>
      <div style={{ animationDelay: `-${index * .61}s` }}><Ace index={index} /></div>
      <figcaption>{name}</figcaption>
    </figure>
  ))}</div>;
}
