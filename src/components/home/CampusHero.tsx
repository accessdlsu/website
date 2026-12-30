"use client";

import { useLanguage } from "@/components/site/Language";
import Link from "next/link";
import { useId, useState, useSyncExternalStore } from "react";
import { Ace } from "@/components/site/Ace";
import s from "./CampusHero.module.css";

type TimeOfDay = "dawn" | "day" | "sunset" | "night";
type TimeMode = "auto" | TimeOfDay;
type Weather = "clear" | "rain" | "snow";

const filipinoLabels = {
  dawn: "MADALING-ARAW", day: "ARAW", sunset: "TAKIPSILIM", night: "GABI",
  clear: "MAALIWALAS", rain: "ULAN", snow: "NIYEBE",
};

const TIME_ORDER: TimeMode[] = ["auto", "dawn", "day", "sunset", "night"];
const WEATHER_ORDER: Weather[] = ["clear", "rain", "snow"];

const SKY_STOPS: Record<TimeOfDay, readonly [string, string, string, string]> = {
  dawn: ["#34476e", "#b86d7d", "#f5a67e", "#ffe4a8"],
  day: ["#3b7ec2", "#6ab0e0", "#a6d8f2", "#e2f4fc"],
  sunset: ["#537b96", "#ee9580", "#ffd276", "#fff3af"],
  night: ["#081122", "#122342", "#1b3257", "#274469"],
};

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

function getLocalTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "sunset";
  return "night";
}

function subscribeTime(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

function Campus({ timeOfDay, weather }: { timeOfDay: TimeOfDay; weather: Weather }) {
  const id = useId();
  const [sky0, sky1, sky2, sky3] = SKY_STOPS[timeOfDay];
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
          <g id={id+"leaf"}>
            <path fill="#103d36" d="M0 9h3V5h4V2h6V0h8v3h5v4h4v4h3v7h-4v3H17v-2H6v-3H0z"/>
            <path fill="#327548" d="M0 9h3V5h4V2h6V0h8v3h5v4h4v4h-5v3h-5v-3h-7v4H9v-2H0z"/>
            <path fill="#88b746" d="M0 9h3V5h4V2h6V0h8v3h-4v2h-7v3H6v3H0zM19 7h5v2h-5zM14 9h2v2h-2z"/>
            <path fill="#f6d769" d="M4 5h3v2H4zM8 2h5v2H8zM13 0h6v1h-6z"/>
          </g>
          <g id={id+"bay"}>
            <path fill="#e3eae7" d="M0 0h12v42H0z"/>
            {/* 3rd floor dark rectangular window */}
            <path fill="#b8c6c2" d="M0 0h12v2H0z"/>
            <path fill="#1b2d2b" d="M2 3h8v7H2z"/>
            <path fill="#2d4743" d="M3 4h6v2H3z"/>
            <path fill="#f5f8f7" d="M0 10h12v2H0z"/>
            {/* 2nd floor recessed window + white balustrade */}
            <path fill="#1b2d2b" d="M2 13h8v9H2z"/>
            <path fill="#35524d" d="M3 14h6v4H3z"/>
            <path fill="#dce5e2" d="M2 20h8v1H2zM2 22h1v1H2zm2 0h1v1H4zm2 0h1v1H6zm2 0h1v1H8z"/>
            <path fill="#f5f8f7" d="M0 23h12v2H0z"/>
            {/* Ground floor arched colonnade opening */}
            <path fill="#132220" d="M2 41V30h1v-2h2v-1h2v1h2v2h1v11z"/>
            <path fill="#2d4743" d="M3 31h6v2H3z"/>
            <path fill="#f2f6f5" d="M0 2h1v40H0zM11 2h1v40h-1z"/>
            <path fill="#c4d1cd" d="M0 40h12v2H0z"/>
          </g>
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
        {/* Background DLSU landmarks: Yuchengco Hall, Skybridge, and Henry Sy Sr. Hall */}
        {/* Don Enrique T. Yuchengco Hall (center-left) */}
        <g aria-hidden="true">
          {/* Tall solid white attic story with two raised flanking roof blocks */}
          <path fill="#b7c5c1" d="M107 34h12v4h-12zm26 0h12v4h-12z"/>
          <path fill="#e7eeec" d="M106 37h14v17h-14zm24 0h14v17h-14z"/>
          <path fill="#d8e2df" d="M120 40h10v14h-10z"/>
          {/* Subtle blind rectangular recessed panels on the attic story */}
          <path fill="#cdd8d5" d="M108 42h4v8h-4zm6 0h4v8h-4zm18 0h4v8h-4zm6 0h4v8h-4z"/>
          <path fill="#f4f8f7" d="M109 43h2v6h-2zm6 0h2v6h-2zm18 0h2v6h-2zm6 0h2v6h-2z"/>
          {/* Main lower building mass */}
          <path fill="#e7eeec" d="M106 54h38v36h-38z"/>
          <path fill="#b7c5c1" d="M106 54h38v2h-38z"/>
          <path fill="#f4f8f7" d="M105 53h40v2h-40z"/>
          {/* Prominent central projecting triangular pediment & dentil cornice */}
          <path fill="#c2cfcc" d="M113 51v-2h4v-2h4v-2h3v-2h2v-1h2v1h2v2h3v2h4v2h4v2z"/>
          <path fill="#f4f8f7" d="M113 50v-1h4v-2h4v-2h3v-2h2v-1h2v1h2v2h3v2h4v2h4v1z"/>
          <path fill="#d3ddda" d="M118 49h14v1h-14zm3-2h8v1h-8zm2-2h4v1h-4z"/>
          <path fill="#b7c5c1" d="M114 51h22v4h-22z"/>
          <path fill="#dde6e3" d="M115 52h20v2h-20z"/>
          {/* Deeply shaded recessed central portico */}
          <path fill="#9fb0ac" d="M115 55h20v30h-20z"/>
          <path fill="#b9c7c3" d="M115 55h20v3h-20z"/>
          {/* Flanking teal-blue window bays + vertical pilasters */}
          {[107, 111, 136, 140].map(x => (
            <path key={`y-pil-${x}`} fill="#d2ddda" d={`M${x} 56h2v29h-2z`}/>
          ))}
          {[59, 67, 75].map(y => (
            <g key={`y-row-${y}`}>
              {/* Flanking bay windows */}
              <path fill="#3f6266" d={`M109 ${y}h2v5h-2zm4 0h2v5h-2zm25 0h2v5h-2zm4 0h2v5h-2z`}/>
              {/* Recessed portico windows */}
              <path fill="#38575b" d={`M118 ${y}h3v5h-3zm6 0h3v5h-3zm6 0h3v5h-3z`}/>
              {/* Subtle white sills */}
              <path fill="#eef4f2" d={`M109 ${y + 5}h2v1h-2zm4 0h2v1h-2zm5 0h3v1h-3zm6 0h3v1h-3zm6 0h3v1h-3zm8 0h2v1h-2zm4 0h2v1h-2z`}/>
            </g>
          ))}
          {/* 4 bold tall white Corinthian columns */}
          {[115, 121, 128, 134].map(x => (
            <g key={`y-col-${x}`}>
              <path fill="#f7faf9" d={`M${x} 57h2v26h-2z`}/>
              <path fill="#c4d1cd" d={`M${x + 1} 57h1v26h-1z`}/>
              <path fill="#dce5e2" d={`M${x - 1} 55h4v2h-4zm0 28h4v2h-4z`}/>
            </g>
          ))}
        </g>
        {/* Skybridge between Yuchengco and Henry Sy Sr. Hall */}
        <path fill="#c8d5d1" d="M146 54h14v5h-14z"/>
        <path fill="#8aa39d" d="M146 55h14v2h-14z"/>
        <path fill="#f2f6f5" d="M146 54h14v1h-14z"/>
        {/* Henry Sy, Sr. Hall (right-of-center, sweeping diagonal louver fins) */}
        <g aria-hidden="true">
          {/* Outer concrete/metal frame */}
          <path fill="#c8d4d2" d="M160 14h56v80h-56z"/>
          <path fill="#8ea19d" d="M160 14h5v80h-5z"/>
          {/* Dark blue-grey glass curtain wall */}
          <path fill="#2b434d" d="M165 16h50v64h-50z"/>
          {/* Subtle reflective glass bands + dark recessed floors */}
          <path fill="#3e5d68" d="M165 16h50v10h-50zm0 16h50v8h-50zm0 18h50v12h-50zm0 18h50v10h-50z"/>
          <path fill="#1b2d34" d="M165 26h50v4h-50zm0 18h50v4h-50zm0 20h50v3h-50z"/>
          {/* Vertical curtain-wall mullions */}
          {[173, 181, 189, 197, 205].map(x => (
            <path key={`hs-m-${x}`} fill="#22353d" d={`M${x} 16h1v64h-1z`}/>
          ))}
          {/* Steeply sweeping diagonal silver-white louver fins (bottom-left to top-right) */}
          {Array.from({ length: 16 }, (_, i) => {
            const x0 = 165 + i * 3;
            const y0 = 78;
            return (
              <path
                key={`hs-fin-${i}`}
                fill={i % 2 ? "#e8f0ee" : "#b8c8c4"}
                d={`M${x0} ${y0}h2v-6h1v-6h1v-6h1v-6h1v-6h1v-6h1v-6h1v-6h1v-6h1v-6h1v-6h2v6h-1v6h-1v6h-1v6h-1v6h-1v6h-1v6h-1v6h-1v6h-1v6h-1v6z`}
              />
            );
          })}
          {/* Trim fins cleanly to the right facade edge */}
          <path fill="#d6e2df" d="M215 14h2v66h-2z"/>
          <path fill="#a3b5b0" d="M216 14h1v80h-1z"/>
          {/* Mint-green signage band along the lower edge of the glass facade */}
          <path fill="#1a3d33" d="M165 76h50v4h-50z"/>
          <path fill="#59c48d" d="M167 77h4v2h-4zm5 0h6v2h-6zm7 0h5v2h-5zm7 0h7v2h-7zm8 0h5v2h-5zm6 0h6v2h-6zm7 0h5v2h-5z"/>
          {/* Circular DLSU green-and-white seal at top-left corner */}
          <path fill="#eef6f2" d="M169 19h4v1h1v4h-1v1h-4v-1h-1v-4h1z"/>
          <path fill="#2e7d47" d="M170 20h2v1h1v2h-1v1h-2v-1h-1v-2h1z"/>
          <path fill="#eef6f2" d="M171 21h1v2h-1z"/>
          {/* Cantilevered soffit shadow + 4 thick white cylindrical pilotis */}
          <path fill="#4e5954" d="M165 80h50v4h-50z"/>
          <path fill="#c9b89e" d="M165 84h50v10h-50z"/>
          {[169, 181, 194, 206].map(x => (
            <g key={`hs-col-${x}`}>
              <path fill="#b7c6c2" d={`M${x} 80h5v14h-5z`}/>
              <path fill="#f2f6f5" d={`M${x + 1} 80h3v14h-3z`}/>
            </g>
          ))}
        </g>
        {/* White neoclassical St. La Salle Hall with green hipped roof, twin wings, central pediment, and flags */}
        {/* Dark green hipped roof peeking above the wing parapets */}
        <path fill="#245c3c" d="M66 89h160v5H66z"/>
        <path fill="#347a4e" d="M68 89h156v2H68z"/>
        {/* Roof & top cornice of wings */}
        <path fill="#9fb0ac" d="M62 93h168v3H62z"/>
        <path fill="#f4f8f7" d="M60 96h172v2H60z"/>
        <path fill="#c2cfcc" d="M62 98h168v1H62z"/>
        {/* Left wing (4 bays) and right wing (4 bays) */}
        {[63, 75, 87, 99, 179, 191, 203, 215].map(x => (
          <use key={x} href={`#${id}bay`} x={x} y="99"/>
        ))}
        {/* Continuous horizontal white cornices across both wings */}
        <path fill="#f7faf9" d="M61 109h170v2H61zM61 122h170v2H61zM61 140h170v2H61z"/>
        <path fill="#9fb0ac" d="M61 142h170v2H61z"/>
        {/* Slightly taller central pavilion */}
        <path fill="#9fb0ac" d="M111 86h68v3h-68z"/>
        <path fill="#f2f6f5" d="M111 89h68v53h-68z"/>
        <path fill="#c5d2cf" d="M111 89h2v53h-2zM177 89h2v53h-2z"/>
        {/* Triangular neoclassical pediment + apex finial */}
        <path fill="#c9d5d2" d="M144 76h2v4h-2z"/>
        <path fill="#f7faf9" d="M116 93v-2h5v-2h6v-2h6v-2h6v-2h4v-2h4v2h4v2h6v2h6v2h6v2h5v2z"/>
        <path fill="#b7c6c2" d="M122 92v-1h5v-2h6v-2h6v-2h4v-1h4v1h4v2h6v2h6v2h5v1z"/>
        <path fill="#7c8f8b" d="M135 88h20v1h-20zm4-2h12v1h-12z"/>
        <path fill="#f7faf9" d="M114 93h62v3h-62z"/>
        <path fill="#9fb0ac" d="M115 96h60v1h-60z"/>
        {/* 2 small arched flanking windows on upper central pavilion */}
        <path fill="#9fb0ac" d="M116 110h5v8h-5zm53 0h5v8h-5z"/>
        <path fill="#dce5e2" d="M117 111h3v6h-3zm53 0h3v6h-3z"/>
        {/* Recessed upper portico wall + 4 tall white columns */}
        <path fill="#d3ddda" d="M124 98h42v25h-42z"/>
        <path fill="#9eb0ac" d="M127 101h8v7h-8zm12 0h10v7h-10zm14 0h8v7h-8z"/>
        <path fill="#c5d2cf" d="M127 112h8v9h-8zm12 0h10v9h-10zm14 0h8v9h-8z"/>
        <path fill="#e3eae7" d="M128 113h6v7h-6zm12 0h8v7h-8zm14 0h6v7h-6z"/>
        {[123, 136, 150, 163].map(x => (
          <g key={x} transform={`translate(${x} 97)`}>
            <path fill="#b7c6c2" d="M0 0h4v2h-1v22h1v2H0v-2h1V2H0z"/>
            <path fill="#f7faf9" d="M0 0h4v1H0zM1 2h2v22H1zM0 24h4v1H0z"/>
          </g>
        ))}
        {/* Two vertical hanging Philippine flag banners flanking the center bay */}
        {[127, 154].map(x => (
          <g key={`ph-${x}`} transform={`translate(${x} 99)`}>
            {/* Left blue vertical half & right red vertical half */}
            <path fill="#1c45a6" d="M0 0h4v22H0z"/>
            <path fill="#d62839" d="M4 0h4v22H4z"/>
            {/* White top triangle */}
            <path fill="#f8fafc" d="M0 0h8v2H0zm1 2h6v2H1zm1 2h4v2H2zm1 2h2v1H3z"/>
            {/* Golden sun & corner stars */}
            <path fill="#ffd23f" d="M3 1h2v3H3zM2 2h4v1H2zM1 0h1v1H1zm6 0h1v1H7z"/>
            {/* Subtle bottom shadow */}
            <path fill="#0f2338" d="M0 21h4v1H0z"/>
            <path fill="#8a1824" d="M4 21h4v1H4z"/>
          </g>
        ))}
        <path fill="#f7faf9" d="M111 122h68v2h-68z"/>
        {/* Ground floor 3 central arched entrance doors */}
        <path fill="#132220" d="M127 141v-11h1v-2h2v-1h4v1h2v2h1v11zm13 0v-11h1v-2h2v-1h4v1h2v2h1v11zm13 0v-11h1v-2h2v-1h4v1h2v2h1v11z"/>
        <path fill="#eef4f2" d="M129 133h6v8h-6zm13 0h6v8h-6zm13 0h6v8h-6z"/>
        <path fill="#8fa09c" d="M132 133h1v8h-1zm13 0h1v8h-1zm13 0h1v8h-1z"/>
        {/* Two small decorative palms flanking the central entrance */}
        <g transform="translate(115 131)">
          <path fill="#132e22" d="M3 8h4v3H3z"/>
          <path fill="#2d6338" d="M1 4h2v2h2v1h2V6h2V4h2v2H9v2H1zM3 1h2v3H3zm4 0h2v3H7z"/>
          <path fill="#5d9946" d="M4 2h1v3H4zm3 0h1v3H7z"/>
        </g>
        <g transform="translate(164 131)">
          <path fill="#132e22" d="M3 8h4v3H3z"/>
          <path fill="#2d6338" d="M1 4h2v2h2v1h2V6h2V4h2v2H9v2H1zM3 1h2v3H3zm4 0h2v3H7z"/>
          <path fill="#5d9946" d="M4 2h1v3H4zm3 0h1v3H7z"/>
        </g>
        {/* Flagpole + green ACCESS/DLSU flag */}
        <path fill="#246345" d="M144 58h1v18h-1zM145 58h10v2h6v7h-7v-2h-9z"/>
        <path fill="#fff6c3" d="M149 60h2v1h2v2h-5v-2h1z"/>
        {/* Foreground green lawn + curved hedge + semi-circular walkway */}
        <path fill="#2a5735" d="M60 142h172v3H60z"/>
        <path fill="#6d9c38" d="M0 145h256v55H0z"/>
        <path fill="#84b546" d="M0 145h256v10H0z"/>
        {/* Semi-circular paved walkway/driveway framing the front lawn */}
        <path fill="#c7bfb2" d="M96 168h98v3H96zm10-3h78v3h-78zm10-3h58v3h-58z"/>
        <path fill="#b2a99c" d="M90 171h110v2H90z"/>
        <path fill="#d8d1c5" d="M100 167h90v1h-90z"/>
        {/* Circular Lasallian Star lawn emblem in perspective */}
        <path fill="#dce5e2" d="M122 149h46v2h10v2h8v3h4v4h-4v3h-8v2h-10v2h-46v-2h-10v-2h-8v-3h-4v-4h4v-3h8v-2h10z"/>
        <path fill="#eef4f2" d="M126 151h38v2h8v2h6v3h-6v3h-8v2h-38v-2h-8v-3h-6v-3h6v-2h8z"/>
        <path fill="#326543" d="M143 151h4v3h9v2h-6v2h4v3h-5v-2h-4v-1h-4v1h-5v2h-4v-3h4v-2h-6v-2h9z"/>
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
  const localTime = useSyncExternalStore(subscribeTime, getLocalTimeOfDay, () => "sunset" as TimeOfDay);
  const randomWeather = useSyncExternalStore(subscribeNever, getInitialRandomWeather, () => "clear" as Weather);
  const hudUnlocked = useSyncExternalStore(subscribePotatoUnlock, getPotatoUnlocked, () => false);
  const [timeMode, setTimeMode] = useState<TimeMode>("auto");
  const [manualWeather, setManualWeather] = useState<Weather | null>(null);
  const activeTime: TimeOfDay = timeMode === "auto" ? localTime : timeMode;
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
      <Campus timeOfDay={activeTime} weather={activeWeather} />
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
