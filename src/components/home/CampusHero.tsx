"use client";

import { useLanguage } from "@/components/site/Language";
import Link from "next/link";
import { useId, useState, useSyncExternalStore } from "react";
import { CampusDetails, CampusLandmarks } from "./CampusLandmarks";
import { Ace } from "@/components/site/Ace";
import s from "./CampusHero.module.css";

import { getLocalMinutes, getLocalSky, subscribeTime, SKY_STOPS, type TimeOfDay } from "@/components/site/localSky";
type TimeMode = "auto" | TimeOfDay;
type Weather = "clear" | "rain" | "snow";

const filipinoLabels = {
  dawn: "MADALING-ARAW", day: "ARAW", sunset: "TAKIPSILIM", night: "GABI",
  clear: "MAALIWALAS", rain: "ULAN", snow: "NIYEBE",
};

const TIME_ORDER: TimeMode[] = ["auto", "dawn", "day", "sunset", "night"];
const WEATHER_ORDER: Weather[] = ["clear", "rain", "snow"];

const STARS = [
  [18, 12], [44, 24], [72, 10], [96, 28], [122, 14], [150, 22], [184, 9],
  [214, 18], [238, 12], [32, 40], [84, 44], [134, 36], [198, 34], [244, 38],
  [60, 18], [112, 8], [168, 12], [228, 26], [14, 28], [144, 18],
] as const;

const RAIN_DROPS = [
  [12, 6], [28, 22], [46, 12], [64, 30], [82, 4], [100, 18], [118, 34], [136, 10],
  [154, 26], [172, 8], [190, 24], [208, 14], [226, 32], [244, 6],
  [20, 48], [38, 64], [56, 52], [74, 70], [92, 44], [110, 60], [128, 74], [146, 50],
  [164, 66], [182, 46], [200, 62], [218, 54], [236, 72],
] as const;

const SNOW_FAR = [
  [8, 6], [26, 18], [52, 8], [78, 22], [104, 10], [130, 26], [156, 12], [182, 24], [210, 8], [238, 20],
  [16, 44], [46, 56], [72, 42], [98, 62], [124, 48], [152, 58], [178, 40], [204, 54], [232, 46],
  [30, 88], [66, 98], [114, 92], [162, 96], [216, 90], [246, 102],
] as const;

const SNOW_SLOW = [
  [14, 10], [42, 28], [76, 14], [108, 34], [138, 18], [168, 30], [202, 12], [234, 26],
  [28, 58], [62, 74], [94, 60], [126, 80], [158, 64], [190, 78], [222, 54], [248, 70],
] as const;

const SNOW_FRONT = [
  [24, 16], [60, 38], [96, 20], [132, 44], [170, 24], [206, 40], [240, 18],
  [40, 78], [84, 92], [122, 82], [160, 96], [196, 84], [228, 98],
] as const;

let clientRandomWeather: Weather | null = null;
function getInitialRandomWeather(): Weather {
  if (!clientRandomWeather) {
    clientRandomWeather = WEATHER_ORDER[Math.floor(Math.random() * WEATHER_ORDER.length)];
  }
  return clientRandomWeather;
}

function subscribeNever() {
  return () => {};
}

function subscribePotatoUnlock(onChange: () => void) {
  window.addEventListener("access:potato-unlocked", onChange);
  return () => window.removeEventListener("access:potato-unlocked", onChange);
}

function getPotatoUnlocked(): boolean {
  try {
    return sessionStorage.getItem("access:potato-unlocked") === "1";
  } catch {
    return false;
  }
}

function Campus({ timeOfDay, colors, weather }: { timeOfDay: TimeOfDay; colors: readonly string[]; weather: Weather }) {
  const id = useId();
  const [sky0, sky1, sky2, sky3] = colors;
  const isNight = timeOfDay === "night";
  const sunY = timeOfDay === "day" ? 18 : timeOfDay === "dawn" ? 42 : 38;
  return (
    <div className={s.campus} aria-hidden="true">
      <svg viewBox="0 0 256 200" preserveAspectRatio="none" shapeRendering="crispEdges">
        <defs>
          <linearGradient id={id+"sky"} x2="0" y2="1">
            <stop stopColor={sky0}/><stop offset=".24" stopColor={sky1}/>
            <stop offset=".43" stopColor={sky2}/><stop offset=".66" stopColor={sky3}/>
          </linearGradient>
          <pattern id={id+"glass"} width="6" height="6" patternUnits="userSpaceOnUse">
            <path fill="#ffcd91" d="M1 1h2v2H1z"/><path fill="#654f65" d="M4 1h1v3H4z"/>
          </pattern>
          <g id={id+"cloud"}>
            <path fill="#fbb38b" d="M0 12h9V9h7V6h9V2h5V0h12v3h5v4h12v3h8v2h12v2H0z"/>
            <path fill="#fff1b5" d="M0 13h26v-2h7V8h9v2h5V7h12v3h8v2h12v2H0zM57 17h29v1H57zM9 17h14v1H9z"/>
          </g>
          <CampusDetails id={id} />
          <g id={id+"grass"}>
            <path fill="#69a642" d="M0 0h2v3h2v3h1V1h2v4h2V3h2v4H9v2H3V6H1V3H0z"/>
            <rect x="6" y="-2" width="3" height="3" fill="#ffca58"/>
          </g>
        </defs>
        <path fill={`url(#${id}sky)`} d="M0 0h256v200H0z"/>
        {isNight ? (
          <>
            <g className={s.stars} fill="#fff9d6">
              {STARS.map(([x, y], i) => (
                <rect key={`star-${i}`} x={x} y={y} width={i % 4 === 0 ? 2 : 1} height={i % 4 === 0 ? 2 : 1} />
              ))}
            </g>
            {/* Pixel crescent moon */}
            <path fill="#fff3c4" d="M210 16h8v2h3v3h2v8h-2v3h-3v2h-8v-2h-3v-3h-2v-8h2v-3h3z"/>
            <path fill={sky0} d="M214 16h7v2h3v3h2v7h-2v3h-3v2h-7v-3h-2v-3h-1v-6h1v-3h2z"/>
          </>
        ) : (
          <path
            fill={timeOfDay === "day" ? "#fff9d6" : "#fff6bf"}
            d={`M135 ${sunY}h16v2h5v3h4v4h3v6h2v15h-2v6h-3v4h-4v3h-6v2h-15v-2h-6v-3h-4v-4h-3v-6h-2V${sunY + 15}h2v-6h3v-4h4v-3h6z`}
          />
        )}
        <use href={`#${id}cloud`} x="24" y="21" opacity={isNight ? ".35" : "1"}/>
        <use href={`#${id}cloud`} x="175" y="11" opacity={isNight ? ".35" : "1"}/>
        <use href={`#${id}cloud`} x="64" y="51" opacity={isNight ? ".3" : "1"}/>
        <path fill="#ffe99d" d="M144 68h80v2h-80zM101 34h26v1h-26zM164 49h25v1h-25z"/>
        <path fill="#513e4a" d="M104 41h3v2h3v-2h3v-1h2v2h-3v2h-2v1h-3v-2h-3zM92 36h3v1h2v-2h3v2h-2v2h-3v-1h-3zM162 29h3v2h2v-2h3v1h-2v2h-4v-2h-2z"/>
        {Array.from({length: 23}, (_, i) => {
          const x = i * 12;
          const y = 66 + (i * 17 % 26) + (i > 8 && i < 15 ? 13 : 0);
          return (
            <g key={i} transform={`translate(${x} ${y})`} opacity=".73">
              <path fill={i % 2 ? "#846575" : "#ad7271"} d="M0 50V0h3v-3h3v-8h1v8h5v3h3v50z"/>
              <path fill={`url(#${id}glass)`} d="M0 2h14v46H0z"/>
              <path fill="#ffb677" d="M0 0h2v49H0z"/>
            </g>
          );
        })}
        <path fill="#46685b" d="M0 110h256v90H0z"/>
        {Array.from({length: 12}, (_, i) => <use key={i} href={`#${id}leaf`} x={i*22} y={99-i%3*4}/>)}
        <CampusLandmarks id={id} />
        <path fill="#432e2d" d="M226 155v-39h-4V95h-6V84h-6V72h-9V61h5v8h9v9h6v8h5V50h9v31h6V68h8V55h7v15h-4v9h-7v11h-6v45h5v14h7v8z"/>
        <path fill="#955338" d="M226 93h3v21h-3zM229 115h3v30h-3zM219 84h3v7h-3zM234 99h2v24h-2z"/>
        {[[191,51],[207,38],[224,31],[241,23],[230,53],[215,58],[245,46],[192,133],[208,122],[232,117],[219,137],[242,135],[43,122],[70,130],[86,137],[49,142]].map(([x,y]) =>
          <use key={x} href={`#${id}leaf`} x={x} y={y}/>
        )}
        <path fill="#112f29" d="M0 156h55v4h25v9h22v11h30v5h50v-4h24v-11h23v-12h27v42H0z"/>
        {[[68,163],[90,176],[111,183],[199,178],[216,166],[237,156],[245,178]].map(([x,y]) =>
          <use key={x} href={`#${id}leaf`} x={x} y={y}/>
        )}
        {[76,96,108,123,193,214,226,242].map((x,i) =>
          <use key={x} href={`#${id}grass`} x={x} y={176+i%3*6}/>
        )}
        <path className={s.lights} fill="#fff99a" opacity={isNight ? "1" : ".8"} d="M88 113h2v2h-2zM210 100h2v2h-2zM113 155h2v2h-2zM234 158h3v3h-3zM202 165h2v2h-2zM81 169h2v2h-2z"/>
        {/* Night atmosphere tint */}
        {isNight && <path fill="#0a162b" opacity=".28" d="M0 0h256v200H0z"/>}
        {/* Weather overlays */}
        {weather === "rain" && (
          <>
            <path fill="#1c2f3d" opacity=".24" d="M0 0h256v200H0z"/>
            <g className={s.rain} fill="#a8d4f0" opacity=".75">
              {RAIN_DROPS.map(([x, y], i) => (
                <path key={`r-${i}`} d={`M${x} ${y}h1v8h-1zM${x - 1} ${y + 8}h1v4h-1z`}/>
              ))}
            </g>
          </>
        )}
        {weather === "snow" && (
          <>
            {/* Crisp frosty sky & icy winter atmosphere */}
            <path fill="#b8ddf5" opacity=".18" d="M0 0h256v145H0z"/>
            {/* Soft frosted snow blanket over the front lawn */}
            <path fill="#eef8ff" opacity=".46" d="M0 145h256v55H0z"/>
            <path fill="#dff1fc" opacity=".32" d="M0 145h256v10H0z"/>
            {/* Cozy warm window & archway glows during snow */}
            <path fill="#ffe28a" opacity=".55" d="M129 133h6v8h-6zm13 0h6v8h-6zm13 0h6v8h-6z"/>
            <path fill="#ffd970" opacity=".45" d="M109 59h2v5h-2zm4 0h2v5h-2zm25 0h2v5h-2zm4 0h2v5h-2zm-24 0h3v5h-3zm6 0h3v5h-3zm6 0h3v5h-3z"/>
            {/* Snow caps on Henry Sy, Yuchengco, St. La Salle Hall roof/pediment/cornice & hedge */}
            <path fill="#f7fcff" d="M160 13h57v2h-57zM107 33h12v2h-12zm26 0h12v2h-12z"/>
            <path fill="#f7fcff" d="M116 90h6v-2h5v-2h6v-2h6v-2h4v-2h4v2h4v2h6v2h6v2h6v2h5v2h-60z" opacity=".88"/>
            <path fill="#f7fcff" d="M66 88h45v2H66zm113 0h47v2h-47zm-68-3h68v2h-68zm-51 56h172v3H60z"/>
            <path fill="#dceefb" d="M60 144h172v1H60z"/>
            {/* Layer 1: far tiny 1px flakes */}
            <g className={s.snowFar} fill="#e6f5ff" opacity=".7">
              {SNOW_FAR.map(([x, y], i) => (
                <rect key={`sfar-${i}`} x={x} y={y} width="1" height="1"/>
              ))}
            </g>
            {/* Layer 2: mid 2px drifting flakes */}
            <g className={s.snowSlow} fill="#ffffff" opacity=".88">
              {SNOW_SLOW.map(([x, y], i) => (
                <rect key={`ss-${i}`} x={x} y={y} width="2" height="2"/>
              ))}
            </g>
            {/* Layer 3: foreground crisp pixel cross (+) snowflakes */}
            <g className={s.snowFront} fill="#ffffff">
              {SNOW_FRONT.map(([x, y], i) => (
                <path key={`sfr-${i}`} d={`M${x + 1} ${y}h1v3h-1zM${x} ${y + 1}h3v1H${x}z`}/>
              ))}
            </g>
          </>
        )}
      </svg>
      <div className={s.ace}><Ace index={0} /></div>
    </div>
  );
}

export function CampusHero() {
  const language = useLanguage();
  const fil = language === "fil";
  const localTime = getLocalSky(useSyncExternalStore(subscribeTime, getLocalMinutes, () => 18 * 60));
  const randomWeather = useSyncExternalStore(subscribeNever, getInitialRandomWeather, () => "clear" as Weather);
  const hudUnlocked = useSyncExternalStore(subscribePotatoUnlock, getPotatoUnlocked, () => false);
  const [timeMode, setTimeMode] = useState<TimeMode>("auto");
  const [manualWeather, setManualWeather] = useState<Weather | null>(null);
  const activeTime: TimeOfDay = timeMode === "auto" ? localTime.phase : timeMode;
  const activeWeather: Weather = manualWeather ?? randomWeather;

  function cycleTime() {
    const next = TIME_ORDER[(TIME_ORDER.indexOf(timeMode) + 1) % TIME_ORDER.length];
    setTimeMode(next);
  }

  function cycleWeather() {
    const next = WEATHER_ORDER[(WEATHER_ORDER.indexOf(activeWeather) + 1) % WEATHER_ORDER.length];
    setManualWeather(next);
  }

  function disableHud() {
    try {
      sessionStorage.removeItem("access:potato-unlocked");
    } catch {}
    window.dispatchEvent(new CustomEvent("access:potato-unlocked"));
  }

  return (
    <section lang={language} className={s.hero} aria-label="ACCESS DLSU">
      <Campus timeOfDay={activeTime} colors={timeMode === "auto" ? localTime.colors : SKY_STOPS[activeTime]} weather={activeWeather} />
      {hudUnlocked && (
        <div className={s.hud} role="group" aria-label={fil ? "Oras at panahon sa kampus" : "Campus atmosphere"}>
          <button type="button" onClick={cycleTime} title={fil ? "Palitan ang oras" : "Switch time of day"}>
            <span className={s.hudDot} data-mode={activeTime} aria-hidden="true" />
            {timeMode === "auto" && "AUTO · "}{fil ? filipinoLabels[activeTime] : activeTime.toUpperCase()}
          </button>
          <button type="button" onClick={cycleWeather} title={fil ? "Palitan ang panahon" : "Switch weather"}>
            {fil ? filipinoLabels[activeWeather] : activeWeather.toUpperCase()}
          </button>
          <button type="button" onClick={disableHud} title={fil ? "Itago ang mga kontrol sa oras at panahon" : "Hide atmosphere switches"}>
            {fil ? "ITAGO" : "HIDE"}
          </button>
        </div>
      )}
      <div className={s.copy}>
        <div className={s.brand}>
          <svg width="24" height="24" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
            <path d="M2 2h8v8H2zM3 0h1v2H3zM5 0h2v2H5zM8 0h1v2H8zM3 10h1v2H3zM5 10h2v2H5zM8 10h1v2H8zM0 3h2v1H0zM0 5h2v2H0zM0 8h2v1H0zM10 3h2v1h-2zM10 5h2v2h-2zM10 8h2v1h-2z"/>
            <path fill="#10271c" d="M3 3h6v6H3z"/><path d="M4 4h2v1h1v2H6v1H4V7h1V5H4zM7 7h1v1H7z"/>
          </svg>
          DE LA SALLE UNIVERSITY
        </div>
        <h1 className={s.logo}>ACCESS<span> DLSU</span></h1>
        <p className={s.motto} lang="en" translate="no">Access your true potential.</p>
        <p>{fil ? "Samahan ng mga mag-aaral ng Computer Engineering sa De La Salle University" : "Association of Computer Engineering Students at De La Salle University"}</p>
        <div className={s.actions}>
          <Link href="/academics/resources">
            <svg aria-hidden="true" width="18" height="16" viewBox="0 0 9 8" fill="currentColor"><path d="M0 0h4v1h4v2H1v4l1-3h7L8 8H0z"/></svg>
            {fil ? "Mga materyal sa pag-aaral" : "Browse resources"}
          </Link>
          <Link href="/about-us">
            {fil ? "Tungkol sa ACCESS" : "About ACCESS"}
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 8 8" fill="currentColor"><path d="M3 0h1v1h1v1h1v1h2v2H6v1H5v1H4v1H3V6h1V5H0V3h4V2H3z"/></svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
