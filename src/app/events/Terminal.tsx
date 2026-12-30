"use client";

import { useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { Ace } from "@/components/site/Ace";
import { getLocalMinutes, getLocalSky, subscribeTime } from "@/components/site/localSky";
import { Aircraft, Airfield, GroundCrew } from "./Airfield";
import ui from "./upcoming/Upcoming.module.css";

export function Terminal() {
  const minutes = useSyncExternalStore(subscribeTime, getLocalMinutes, () => 18 * 60);
  const [paused, setPaused] = useState(false);
  const { colors: [top, middle, low, horizon] } = getLocalSky(minutes);
  const hour = minutes / 60;
  const night = hour < 6 || hour >= 19;
  const progress = night ? ((hour + 5) % 24) / 11 : (hour - 6) / 13;
  const darkness = Math.min(1, Math.max(0, 6 - hour, hour - 19));
  return (
    <header
      className={ui.terminal}
      data-paused={paused}
      style={{ backgroundImage: `linear-gradient(${top}, ${middle} 28%, ${low} 56%, ${horizon} 84%)` }}
    >
      <div className={ui.sign}>
        <div aria-hidden="true" className={ui.pilot}>
          <Ace index={0} />
          <svg viewBox="0 0 24 28" shapeRendering="crispEdges">
            <path fill="#10182b" d="M4 2h3V1h10v1h3v3h-2v2H6V5H4zM5 16h14v9H5z"/>
            <path fill="#263f62" d="M5 3h14v2H5zM6 17h12v7H6z"/>
            <path fill="#ffce56" d="M7 5h10v1H7zM11 2h2v2h-2zM5 17h3v1H5zm11 0h3v1h-3z"/>
            <path fill="white" d="M9 16h6v2h-1v2h-1v2h-2v-2h-1v-2H9z"/>
            <path fill="#dd5144" d="M11 17h2v5h-2z"/>
          </svg>
        </div>
        <div>
          <span translate="no">ACCESS International Airport</span>
          <h1>Events</h1>
        </div>
      </div>
      <svg aria-hidden="true" viewBox="0 0 480 124" className={ui.runway} shapeRendering="crispEdges">
        <defs>
          <Aircraft />
        </defs>
        <g opacity={darkness} fill="#fff">
          {Array.from({ length: 56 }, (_, i) => (
            <rect key={i} x={(i * 137) % 480} y={(i * i * 7 + i) % 53} width="1" height="1" />
          ))}
        </g>
        <g
          opacity={Math.min(1, progress * 12, (1 - progress) * 12)}
          transform={`translate(${265 + 145 * progress} ${60 - 40 * Math.sin(Math.PI * progress)})`}
        >
          <circle r="15" fill={night ? "#e5f6ff" : "#ffefaa"} />
          {night && <path fill="#bbd6ea" d="M-9 -5h5v4h-5zM2 5h4v4H2zM5 -9h3v3H5z" />}
        </g>
        <path fill="#fff6df" opacity={0.65 - darkness * 0.5} d="M0 45h26v-5h9v-6h20v5h13v6h18v3H0zm278 2h17v-5h13v-5h13v6h16v4h26v3h-85zm130-21h15v-6h18v-5h17v7h22v7h-72z"/>
        {Array.from({length:32},(_,i) => (
          <g key={i} transform={`translate(${i*15} ${73-i*11%18})`}>
            <path fill="#3c5674" opacity=".7" d="M0 0h4v-3h6v3h5v28H0z"/>
            <path fill={night ? "#ffd073" : "#a3c6dc"} opacity=".65"
              d="M2 3h3v2H2zm5 0h3v2H7zm0 5h3v2H7zm5 0h2v2h-2zM2 13h3v2H2z"/>
          </g>
        ))}
        <Airfield night={night} />
        <use href="#jet" className={ui.takeoff}/>
        <use href="#jet" className={ui.touchdown}/>
        <GroundCrew />
      </svg>
      <button className={ui.pause} onClick={() => setPaused(!paused)} aria-label={paused ? "Resume animation" : "Pause animation"}>
        {paused ? <Play size={18}/> : <Pause size={18}/>}
      </button>
    </header>
  );
}
