"use client";

import { useId, useSyncExternalStore } from "react";
import { getLocalMinutes, getLocalSky, subscribeTime } from "@/components/site/localSky";
import s from "./City.module.css";

const floors = ["#52dacc", "#8ab7ed", "#ffc469", "#ae98ee", "#87ebac", "#ff987b"];

export function City() {
  const id = useId();
  const minutes = useSyncExternalStore(subscribeTime, getLocalMinutes, () => 18 * 60);
  const { phase, colors } = getLocalSky(minutes);
  const sky = phase === "dawn" || phase === "sunset" ? "twilight" : phase;

  return (
    <div aria-hidden="true" className={s.city} data-sky={sky} style={{ background: `linear-gradient(${colors.join(", ")})` }}>
      <div className={s.stars} />
      <div className={s.sun} />
      {[12, 32, 6, 23, 41, 17].map((top, i) => (
        <svg key={top} className={s.cloud} viewBox="0 0 80 18"
          style={{ top: top + "%", animationDelay: -i * 21 + "s", width: 12 + i * 2 + "%" }}>
          <path fill="currentColor" d="M0 16v-3h9V9h8V6h13V2h5V0h13v3h5v5h11v4h9v2h7v2zM7 18h14v-1H7z" />
          <path fill="#6095bc" opacity=".35" d="M9 16v-2h19v-3h14V8h7V5h4v3h11v4h9v2h7v2z"/>
        </svg>
      ))}
      <svg className={s.blocks} viewBox="0 0 640 360" preserveAspectRatio="none" shapeRendering="crispEdges">
        <defs>
          {floors.map((color, i) => (
            <pattern id={id + i} key={color} width="24" height="36" patternUnits="userSpaceOnUse">
              <rect width="24" height="36" fill="#12273e"/>
              {[0, 1, 2, 3, 4, 5].map(row => (
                <g key={row} transform={'translate(0 ' + row * 6 + ')'}>
                  <path fill="#284661" d="M0 0h24v1H0zM1 2h22v3H1z"/>
                  <path fill={row === 2 ? "#ffce79" : color} opacity={row % 3 ? .8 : .4}
                    d={["M1 2h3v3H1zM13 2h7v3h-7z","M5 2h3v3H5zM17 2h3v3h-3z","M1 2h7v3H1zM9 2h3v3H9zM21 2h2v3h-2z"][(row + i) % 3]}/>
                </g>
              ))}
            </pattern>
          ))}
        </defs>
        {[0, 1, 2].map(layer => (
          <g key={layer} opacity={[.26, .56, 1][layer]}>
            {Array.from({ length: 22 }, (_, i) => {
              const n = (i * 37 + layer * 17 + i * i * 7) % 101;
              const x = i * 31 - 12 - layer * 5;
              const height = Math.round(46 + n * .73 + Math.pow(Math.abs(x - 305) / 320, 3) * (155 - layer * 45) - layer * 18);
              const color = floors[n % floors.length];
              return (
                <g key={i} transform={'translate(' + x + ' ' + (360 - height) + ')'}>
                  <path fill="#11243a" d="M2 0v-5h6v-7h12v7h6v5zM12-12v-18h1v18z"/>
                  <rect className={s.light} x="12" y="-31" width="2" height="2" fill="#ff7853"/>
                  <rect width="34" height={height} fill="#0a192e"/>
                  <rect x="2" y="4" width="25" height={height} fill={'url(#' + id + n % floors.length + ')'}/>
                  <rect x="28" y="2" width="2" height={height} fill={color} opacity=".36"/>
                  <path fill={color} d="M0 1h31v1H0zM6-4h17v1H6z"/>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      <div className={s.road}>
        {floors.map((color, i) => (
          <svg className={s.car} key={color} viewBox="0 0 24 9" style={{ color, animationDelay: -i * 2.3 + "s" }}>
            <path fill="currentColor" d="M0 7V3h4V1h2V0h9v1h2v2h5v1h2v3z"/>
            <path fill="#09172d" d="M6 1h4v2H6zM11 1h4v2h-4zM3 6h4v3H3zM17 6h4v3h-4z"/>
            <path fill="#fff3af" d="M21 4h3v2h-3z"/><path fill="#ff554d" d="M0 4h2v2H0z"/>
          </svg>
        ))}
      </div>
      <div className={s.shower} />
    </div>
  );
}

export function Roof() {
  return (
    <svg aria-hidden="true" className={s.roof} viewBox="0 0 600 100" shapeRendering="crispEdges">
      <g fill="#0c1b32">
        <path d="M0 100V87h8v-5h18V70h96v12h26V49h10v-5h270v5h10v33h142v5h20v13z"/>
        <path d="M52 70V46h7V22h4V4h3v18h4v24h7v24zM34 70V35h3v35zM87 70V47h3v23z"/>
        <path stroke="#182e49" strokeWidth="2" fill="none" d="M24 71L64 24l43 47M6 85V75h140M116 75v10m16-10v10M445 85V74h136v11"/>
        <path fill="#46718a" d="M54 48h20v3H54zM61 24h4v22h-4zM55 55h6v15h-6zM29 72h89v8H29z"/>
        <path fill="#73fada" d="M48 44h32v2H48zM55 30h19v2H55zM29 72h89v2H29z"/>
        <path className={s.light} fill="#ff694e" d="M61 3h7v6h-7zM33 33h5v4h-5z"/>
        {Array.from({length: 8}, (_, i) => <path key={i} transform={'translate(' + i * 10 + ' 0)'} d="M34 76h7v3h-7z"/>)}
        <path fill="#304d69" d="M154 51h278v31H154zM161 47h264v3H161z"/>
        <path d="M157 53h272v27H157z"/>
        <path fill="#5af6ce" d="M165 48h256v2H165zM159 55h2v23h-2zM425 55h2v23h-2z"/>
        <g transform="translate(180 55) scale(3 2.6)" fill="#8affdd">
          <path d="M0 9V2h2V0h6v2h2v7H7V6H3v3zM3 2v2h4V2z" fillRule="evenodd"/>
          {[13,26].map(x => <path key={x} transform={'translate(' + x + ' 0)'} d="M0 2h2V0h8v2H3v5h7v2H2V7H0z"/>)}
          <path d="M39 0h10v2h-7v1h6v2h-6v2h7v2H39z"/>
          {[52,65].map(x => <path key={x} transform={'translate(' + x + ' 0)'} d="M0 0h10v2H3v1h7v6H0V7h7V5H0z"/>)}
        </g>
        <path d="M457 85V65h-12V54h13v-4h107v4h13v11h-12v20z"/>
        <path fill="#376177" d="M448 55h127v6H448zM463 67h97v13h-97z"/>
        <path fill="#ffca61" d="M455 55h18v2h-18zM550 55h18v2h-18zM497 52h6v3h16v-3h6v8h-6v-3h-16v3h-6z"/>
        <path d="M470 67h8v13h-8zM545 67h8v13h-8zM486 70h51v10h-51z"/>
        <g className={s.chopper}>
          <path d="M472 37V26h4v-5h7v-4h15v-6h4v6h12v6h7v4h29l4-11h6v19h-39v5h-9v4h9v3h-47v-3h9v-4h-7v-3z"/>
          <path fill="#36c5ac" d="M475 35v-7h5v-6h6v-2h25v5h6v5h36v2h-36v5h-37v-2z"/>
          <path d="M478 31v-4h5v-5h10v9zM496 22h9v9h-9zM508 26h6v5h-6zM487 40h21v4h-21z"/>
          <path fill="#9ceaff" d="M484 23h7v2h-7zM498 23h5v2h-5z"/>
          <path fill="#ffbf51" d="M475 33h41v2h-41zM554 18h4v7h-4z"/>
          <path className={s.rotor} d="M447 9h106v3H447z"/>
          <path className={s.tail} fill="#ffb849" d="M555 20h2v18h-2zM547 28h18v2h-18z"/>
        </g>
        <path fill="#345371" d="M4 89h592v8H4z"/>
        <path fill="#59e9c9" d="M9 84h582v2H9zM0 89h600v2H0z"/>
        {Array.from({length: 24}, (_, i) => <path key={i} transform={'translate(' + i * 25 + ' 0)'} fill={i % 4 ? "#14273e" : "#ffc45d"} d="M7 93h13v3H7z"/>)}
      </g>
    </svg>
  );
}
