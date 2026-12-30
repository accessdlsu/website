"use client";

import { useId, useSyncExternalStore } from "react";
import { getLocalMinutes, getLocalSky, subscribeTime } from "@/components/site/localSky";
import { Ace } from "@/components/site/Ace";
import { EastShops } from "./EastShops";
import { WestShops } from "./WestShops";
import { PlazaPark } from "./PlazaPark";
import s from "./PlazaMap.module.css";

type Props = {
  onVisit: (place: string) => void;
  seated: boolean;
  accessory: number;
  emote: string;
  onSecret: () => void;
  found: boolean;
};

const shops = [["cafe",20],["library",118],["arcade",276],["workshop",374]] as const;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const localDay = () => new Date().getMonth() * 32 + new Date().getDate();
const ink = "#292841";

function Person({ shirt, seated = false, accessory = 0, emote = "" }: {
  shirt: string; seated?: boolean; accessory?: number; emote?: string;
}) {
  return <g>
    <ellipse cy="1" rx="10" ry="3" fill="#442f49" opacity=".26"/>
    <g className={seated ? undefined : s.bob}>
      <path fill={ink} d="M-6-12H6V-2H2V-6H-2V-2H-6ZM-8-21H-6V-24H5V-22H8V-12H6V-10H-6V-12H-8Z"/>
      <path fill="#ffbf8b" d="M-6-17H-2V-20H1V-18H6V-12H-6ZM-8-9H8V-5H-8Z"/>
      <path stroke={ink} strokeWidth="2" d="M-3-16v3m6-3v3"/>
      <path fill={shirt} d="M-7-11H7V-8H5V-5H-5V-8H-7Z"/>
      <path fill="white" d="M-2-11h4v2h-4z"/>
      <path stroke={ink} strokeWidth="3" d={seated ? "M-5-6v5h-3m13-5v5h3" : "M-7-1h5M2-1h5"}/>
      {accessory === 1 && <path fill="#ffbe42" d="M-9-19v-4h4v-3H5v3h3v2h3v2Z"/>}
      {accessory === 2 && <path fill="#ffdc50" stroke={ink} d="M-7-22v-7l4 4 3-6 3 6 4-4v7Z"/>}
      {accessory === 3 && <path fill="#7ae7ff" stroke={ink} d="M-10-18h4v6h-4zM6-18h4v6H6zM-9-18v-6h4v-2H5v2h4v6H7v-4H4v-2h-8v2h-3v4Z"/>}
    </g>
    {emote && <g key={emote} className={s.pop}>
      <path fill="#fffbee" stroke={ink} strokeWidth="2" d="M-17-52H17V-35H3L0-31-3-35H-17Z"/>
      <text y="-39" fontSize={emote.length > 4 ? 7 : 12} textLength={emote.length > 5 ? 30 : undefined} lengthAdjust="spacingAndGlyphs">{emote}</text>
    </g>}
  </g>;
}

export function PlazaMap({ onVisit, seated, accessory, emote, onSecret, found }: Props) {
  const id = useId();
  const minutes = useSyncExternalStore(subscribeTime, getLocalMinutes, () => 720);
  const day = useSyncExternalStore(subscribeTime, localDay, () => 192);
  const { phase, colors } = getLocalSky(minutes);
  const dark = phase === "night" || phase === "sunset";
  const season = Math.floor(((day >> 5) + 1) % 12 / 3);
  const rain = (day + Math.floor(minutes / 180)) % 5 === 0;
  const leaves = ["#49968b", "#ea8698", "#54a54e", "#d46b37"][season];
  const tips = ["#ddf9ef", "#ffd2ce", "#a6d952", "#ffc052"][season];
  const paint = (name: string) => `url(#${id}${name})`;
  const use = (name: string, x: number, y: number) => <use key={x + "," + y} href={"#" + id + name} x={x} y={y}/>;
  function target(place: string, x: number, y: number, w: number, h: number) {
    return <button key={place} type="button" aria-label={place === "Ace" ? "Find Ace" : "Visit " + place}
      className={s.target} style={{ left: x / 4.8 + "%", top: y / 2.4 + "%", width: w / 4.8 + "%", height: h / 2.4 + "%" }}
      onClick={() => place === "Ace" ? onSecret() : onVisit(place)}/>;
  }
  return <div className={s.map} role="group" aria-label="ACCESS town plaza">
    <svg viewBox="0 0 480 240" aria-hidden="true" shapeRendering="crispEdges" textAnchor="middle" fill={ink}>
      <defs>
        <linearGradient id={id+"sky"} x2="0" y2="1">
          {colors.map((c,i) => <stop key={i} offset={i/3} stopColor={c}/>)}
        </linearGradient>
        <pattern id={id+"grass"} width="33" height="23" patternUnits="userSpaceOnUse">
          <rect width="33" height="23" fill={season === 0 ? "#acdaca" : "#80bf60"}/>
          <path stroke="#449665" d="M4 6h5m-3 0V3m16 15h4m-2 0v-2"/>
          <path stroke="#d3e982" strokeWidth="2" d="M15 10h3M1 20h2"/>
        </pattern>
        <pattern id={id+"stone"} width="24" height="12" patternUnits="userSpaceOnUse">
          <rect width="24" height="12" fill="#f2cf94"/>
          <path stroke="#dfb47f" d="M0 0h24M0 6h24M6 0v6m12 0v6"/>
          <path stroke="#ffe6af" d="M7 1h8M1 7h6"/>
        </pattern>
        <g id={id+"tree"}>
          <ellipse rx="17" ry="5" fill="#24614e" opacity=".5"/>
          <path fill="#724335" stroke={ink} strokeWidth="2" d="M-5 0v-19H5V0Z"/>
          <path fill="#205848" stroke={ink} strokeWidth="2" d="M-17-11V-27H-13V-35H-7V-41H7V-36H12V-29H17V-13H12V-8H-9V-11Z"/>
          <path fill={leaves} d="M-16-17V-26H-12V-34H-6V-40H6V-35H11V-28H16V-19H10V-15H3V-18H-4V-14H-11V-17Z"/>
          <path fill={tips} d="M-12-26V-34H-6V-40H6V-35H10V-32H0V-29H-6V-26ZM-14-23h5v3h-5zM5-26h5v3H5z"/>
          <path fill="#124039" opacity=".5" d="M-15-15h5v3h6v2h10v-3h5v-4h4v5h-4v3H7v2H-8v-2h-7z"/>
          <path fill={tips} d="M-9-30h4v-3h5v2h-3v3h-6zm15 4h3v-3h4v4H9v2H6zm-18 5h4v2h-4zM2-37h3v2H2z"/>
          <path fill={ink} opacity=".32" d="M-5-26h4v3h6v2h-8v-2h-2zm-6 10h7v2h-7zm18-3h6v2H7z"/>
        </g>
        <g id={id+"lamp"}>
          <ellipse cy="1" rx="6" ry="2" fill="#523d4b" opacity=".45"/>
          <path fill={ink} d="M-5 0v-3h2v-4h2v-11h-3v-9h-2v-2h3v-2h2v-3h2v3h2v2h3v2H4v9H1v11h2v4h2v3z"/>
          <path fill="#d79b5b" d="M-3-4h6v1h-6zm0-23h6v1h-6zM-1-17h2v2h-2z"/>
          <path fill={dark ? "#fff6ac" : "#bfe9e0"} d="M-3-25h2v6h-2zm4 0h2v6H1z"/>
          {dark && <g className={s.glow}>
            <circle cy="-22" r="12" fill="#ffca50" opacity=".25"/>
            <path fill="#ffd66b" opacity=".25" d="M-3-20L-12 2h24L3-20z"/>
          </g>}
        </g>
        <g id={id+"bike"} fill="none" stroke={ink} strokeWidth="1.5">
          <circle cx="-8" r="6"/><circle cx="8" r="6"/>
          <path stroke="#cd4731" d="M-8 0L-3-8 1 0H-8L5-7 8 0M1 0L5-7"/>
          <path d="M-6-9h5M6-6l-2-5h5"/>
        </g>
        <g id={id+"flower"}>
          <path fill="#23684b" d="M-4-4h3v-2h2v2h3v3h-8z"/>
          <path fill="currentColor" d="M-3-8h2v-2h3v2h2v3h-7z"/>
          <path stroke="#ffd550" strokeWidth="2" d="M-1-7h2"/>
        </g>
      </defs>
      <rect width="480" height="90" fill={paint("sky")}/>
      {dark && range(53).map(i => <rect key={i} x={i*137%480} y={i*17%48} width="1" height="1" fill="white"/>)}
      <circle cx="240" cy="23" r="16" fill="#ffec9e" opacity=".25"/>
      <path fill={dark ? "#fff8ce" : "#ffe278"} d="M229 17h5v-5h12v5h5v12h-5v5h-12v-5h-5Z"/>
      {[14,146,300,410].map((x,i) => <path key={x} transform={`translate(${x} ${9+i%2*11})`} fill="white" opacity={dark ? .18 : .75} d="M0 9h9V5h8V0h17v5h8v4h13v4H0Z"/>)}
      <g className={dark ? s.night : undefined}>
        <path fill="#50878a" d="M0 38l31 15 49-24 39 23 44-19 37 24 23-14 17 10 44-24 35 21 44-13 42 15 52-23 23 12v52H0Z"/>
        <path fill="#345668" d="M0 61h480v25H0z"/>
        {range(40).map(i => <g key={i} transform={`translate(${i*12} ${44+i*17%23})`}>
          <path fill={i%2 ? "#3d6776":"#497a80"} d="M0 0h3v-4h6v4h3v31H0z"/>
          <path fill={dark ? "#ffda83":"#95beba"} d="M2 3h2v2H2zm5 0h2v2H7zM2 8h2v2H2zm5 5h2v2H7z"/>
        </g>)}
        <rect y="76" width="480" height="164" fill={paint("grass")}/>
        {range(22).map(i => use("tree",i*23,87+i%3*5))}
        <path fill={paint("stone")} stroke="#ae905e" strokeWidth="3" d="M222 81h36v35h222v30H360v28h-78v31h-24v35h-36v-35h-30v-31h-78v-28H0v-30h222Z"/>
        <ellipse cx="240" cy="158" rx="72" ry="38" fill={paint("stone")} stroke="#c39169" strokeWidth="3"/>
        <WestShops dark={dark}/>
        <EastShops dark={dark}/>
        {[12,111,213,267,369,470].map(x => use("lamp",x,126))}
        {use("bike",88,145)}{use("bike",388,143)}
        {[0,1].map(i => <g key={i} transform={`translate(${i ? 340 : 39} 135)`}>
          <g className={s.walk}><Person shirt={i ? "#f06378" : "#5c8eff"}/></g>
        </g>)}
        <PlazaPark/>
        {range(32).map(i => <g key={i} color={["#fff9d7","#ff7291","#ffe459"][i%3]}>
          {use("flower",i%2 ? 84+i*17%24 : 353+i*13%37,156+i*23%75)}
        </g>)}
        {[185,295].map(x => <g key={x} transform={`translate(${x} 143)`}>
          <path fill="#5d3642" d="M-10-8h20L7 2H-7z"/>
          <path fill="#da8254" d="M-8-7H8L6 0H-6z"/>
          <path fill="#28604d" d="M-11-8v-7h4v-4H7v4h4v7z"/>
          {[-6,0,6].map(a => <g key={a} color={a ? "#ff8d8d" : "#fff5b1"}>{use("flower",a,a?-8:-12)}</g>)}
        </g>)}
        {[0,14,467,481].map(x => use("tree",x,190))}
        {range(18).map(i => use("tree",i<9 ? i*24 : 288+(i-9)*24,i===6 ? 269 : i===10 ? 258 : 247+i%3*10))}
        <g transform={seated ? "translate(311 191)" : "translate(240 207)"}>
          <path fill="#fff377" stroke={ink} d="M-5-40H5L0-34Z" visibility={emote ? "hidden" : "visible"}/>
          <Person shirt="#00bc82" seated={seated} accessory={accessory} emote={emote}/>
        </g>
        <g transform={found ? "translate(454 202)" : "translate(454 213)"}>
          <g transform="translate(-12 -28) scale(.333333)">
            <Ace index={0}/>
          </g>
          {found && <text y="-30" fill="#fff" fontSize="10" stroke={ink} paintOrder="stroke">ACE!</text>}
        </g>
        {use("tree",449,245)}
      </g>
      {rain && <g className={s.rain} stroke="#efffff" opacity=".65">
        {range(110).map(i => <path key={i} d={`M${i*139%490} ${i*79%260-20}${season===0 ? "h2" : "l-2 6"}`}/>)}
      </g>}
    </svg>
    {shops.map(([name,x]) => target(name,x,21,86,98))}
    {target("board",22,140,58,59)}
    {target("campfire",111,163,58,62)}
    {target("bench",280,161,62,50)}
    {target("post",400,139,50,61)}
    {!found && target("Ace",438,187,34,34)}
    <span className={s.status} role="status">{found && "Ace found!"} {emote}</span>
  </div>;
}
