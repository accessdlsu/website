"use client";

import { useLanguage } from "@/components/site/Language";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import s from "./CollaborationBelt.module.css";

type Collaborator = {
  name: string;
  mark: string;
  detail?: string;
  color: string;
  glyph: string;
  logo?: string;
};

const archiveLogos = [
  ["00-fast", "FAST"], ["01-edge", "EDGE"],
  ["02-dlsu-lasallian", "DLSU Lasallian"], ["03-dlsu-coop", "DLSU Coop"],
  ["04-cosca-love", "COSCA LOVE"], ["05-dlsu-architecture", "DLSU Architecture"],
  ["06-acp", "ACP"], ["07-mes", "MES"], ["08-red-cross", "Red Cross"],
  ["09-dlsu-data-science", "DLSU Data Science"], ["10-data-science-wordmark", "Data Science"],
  ["11-dlsu-med", "DLSU Med"], ["12-jema", "JEMA"],
] as const;

const collaborators: Collaborator[] = [
  ...archiveLogos.map(([logo, name]) => ({
    name, mark: "", color: "#e9f5df",
    glyph: "", logo: `/partners/${logo}.png`,
  })),
  { name: "DataCamp Donates", mark: "DataCamp", detail: "Donates", color: "#64e7c0",
    glyph: "M0 2h18v14H0zM2 6v8h14V6zm1 1h2v1h1v1h1v2H6v1H5v1H3v-2h2V9H3zm6 4h5v2H9zM2 3v1h2V3zm4 0v1h2V3z" },
  { name: "ASME", mark: "ASME", color: "#87ccff",
    glyph: "M7 0h4v3h2V2h2v1h1v2h-1v2h3v4h-3v2h1v2h-1v1h-2v-1h-2v3H7v-3H5v1H3v-1H2v-2h1v-2H0V7h3V5H2V3h1V2h2v1h2zM7 5v1H6v1H5v4h1v1h1v1h4v-1h1v-1h1V7h-1V6h-1V5zM8 8h2v2H8z" },
  { name: "Red Cross Youth", mark: "Red Cross", detail: "Youth", color: "#ff948c",
    glyph: "M3 3h4v1h2v2h1V4h2V3h4v2h2v6h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2V9H0V5h3zM2 7v1h4V6H4v1zm4 1v2h2v2h2V9h2V7h-2V5H8v3zm6 1v2h4V9z" },
  { name: "UVMW 2026", mark: "UVMW", detail: "2026", color: "#c5abff",
    glyph: "M0 7h2v5H0zm4-4h2v12H4zm4 2h2v8H8zm4-4h2v16h-2zm4 5h2v6h-2z" },
];

export function CollaborationBelt() {
  const language = useLanguage();
  const fil = language === "fil";
  const [paused, setPaused] = useState(false);
  return (
    <section data-collaborators lang={language} className={s.belt} aria-label={fil ? "Mga katuwang" : "Collaborators"} data-paused={paused}>
      <div className={s.header}>
        <h2>{fil ? "Mga katuwang namin" : "Our collaborators"}</h2>
        <Link href="/about-us/21st-archives" className={s.pixelKey}>
          {fil ? "Arkibo ng 21st ACCESS" : "21st archives"}
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges">
            <path d="M2 3h3v2h2v2h2v2H7v2H5v2H2v-2h2V9h2V7H4V5H2zm7 0h2v2h2v2h2v2h-2v2h-2v2H9v-2h2V9h2V7h-2V5H9z" fillRule="evenodd" />
          </svg>
        </Link>
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={fil
            ? (paused ? "Ituloy ang paggalaw ng mga logo" : "Ihinto muna ang paggalaw ng mga logo")
            : (paused ? "Play collaborator conveyor" : "Pause collaborator conveyor")}
          className={`${s.pixelKey} ${s.pixelIconKey}`}
        >
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 8 8" fill="currentColor" shapeRendering="crispEdges">
            <path d={paused ? "M1 0h2v1h2v1h1v1h2v2H6v1H5v1H3v1H1z" : "M1 0h2v8H1zm4 0h2v8H5z"} />
          </svg>
        </button>
      </div>
      <div className={s.machine}>
        <div className={s.track}>
          {[0, 1].map(copy => (
            <ul key={copy} className={s.run} aria-hidden={copy === 1}>
              {collaborators.map(({ name, logo, color, glyph, mark, detail }) => (
                <li key={name} style={{ color }}>
                  <span className={s.name}>{name}</span>
                  <div className={s.cargo} aria-hidden="true">
                    {logo ? <Image src={logo} width={164} height={52} alt="" /> : (
                      <>
                        <svg width="36" height="36" viewBox="0 0 18 18" shapeRendering="crispEdges">
                          <path fill="currentColor" fillRule="evenodd" d={glyph} />
                        </svg>
                        <div><strong>{mark}</strong>{detail && <small>{detail}</small>}</div>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ))}
        </div>
        <div className={s.rollers} aria-hidden="true" />
      </div>
    </section>
  );
}
