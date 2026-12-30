import type { ReactNode } from "react";
import s from "./ProfileCard.module.css";

const finishes = {
  Member: "Emerald foil",
  "New Member": "Sprout foil",
  "Old Member": "Jade holo",
  "Honorary Member": "Rose gold",
  Officer: "Gold holo",
  "Junior Officer": "Copper foil",
  "Committee Officer": "Silver holo",
  "Assistant Vice President": "Sapphire foil",
  "Vice President": "Amethyst holo",
  "Executive Vice President": "Ruby prism",
  President: "Crown gold",
  Alumni: "Prism foil",
  "Honorary Alumni": "Aurora holo",
} as const;
type Edition = keyof typeof finishes;

const sprout = "M15 8V6h-4V5H9V2h5v1h2v2h1V3h2V2h4v3h-2v1h-4v2z";
const crown = "M9 2h2v2h2v1h1V3h1V1h2v2h1v2h1V4h2V2h2v6H9z";
const cap = "M4 4h4V3h4V2h8v1h4v1h4v2h-2v5h-2V6h-2v2H10V6H4z";
const crests: Record<Edition, string> = {
  Member: sprout, "New Member": sprout,
  "Old Member": "M14 8V6H9V4H7V2h5v2h2V1h4v3h2V2h5v2h-2v2h-5v2z",
  "Honorary Member": "M11 2h4v2h2V2h4v4h-2v1h-2v1h-2V7h-2V6h-2z",
  Officer: crown,
  "Junior Officer": "M15 8V4h-2V1h6v3h-2v4zM8 6h4v2H8zm12 0h4v2h-4z",
  "Committee Officer": "M8 5h4V3h8v2h4v3H8zM5 8h2v6H5zm20 0h2v6h-2z",
  "Assistant Vice President": "M8 3h4v2h3V3h2v2h3V3h4v3h-3v2H11V6H8z",
  "Vice President": "M7 2h3v2h3v2h1V3h1V1h2v2h1v3h1V4h3V2h3v4h-3v2H10V6H7z",
  "Executive Vice President": "M5 1h2v2h4v2h2v2h1V3h1V1h2v2h1v4h1V5h2V3h4V1h2v4h-2v2h-3v1H10V7H7V5H5z",
  President: crown, Alumni: cap, "Honorary Alumni": cap,
};

export function Sprite({ name, edition }: { name: string; edition: Edition }) {
  const seed = Array.from(name).reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 0);
  const suit = ["#53dab0", "#8bc5ff", "#ff997d", "#c3a2ff", "#fbc95c", "#a9e470"][seed % 6];
  return (
    <svg className={s.sprite} viewBox="0 0 32 32" shapeRendering="crispEdges">
      <path fill="#071523" d="M9 7h14v2h3v3h2v9h-3v2h3v6h-5v-2h-2v4h-6v-3h-2v3H7v-4H4v-6h3v-2H4v-7h2V9h3z"/>
      <path fill={suit} d="M9 9h14v2h2v2h1v5h-2v2H8v-2H6v-5h1v-2h2zM9 22h14v4h-4v3h-2v-3h-6v3H9zM6 23h2v3H6zm18 1h2v3h-2z"/>
      <path fill="#071523" d="M10 11h12v1h2v6H8v-6h2z"/>
      <path fill="#fff" opacity=".55" d="M9 9h10v1H9zm-2 2h2v2H7zm2 11h12v1H9z"/>
      <path fill="#f7ffcd" d={seed % 3 === 0 ? "M11 13h3v3h-3zm7 0h3v3h-3z" :
        seed % 3 === 1 ? "M11 13h2v3h-2zm6 1h4v2h-4z" : "M11 14h1v-1h2v1h1v2h-1v-1h-2v1h-1zm6 0h1v-1h2v1h1v2h-1v-1h-2v1h-1z"}/>
      <path fill="#fff6c6" d="M14 23h4v2h-4z"/>
      <path fill="var(--accent)" d={crests[edition]} />
      {edition === "President" && <path fill="#f84b74" d="M15 5h2v2h-2z"/>}
      {edition.startsWith("Honorary") && <path fill="#ffdf83" d="M5 17H3v-3H1v7h2v2h4v-3H5zm22 0h2v-3h2v7h-2v2h-4v-3h2z"/>}
    </svg>
  );
}

export function ProfileCard({ edition, name, detail, portrait, children }: {
  edition: Edition; name: string; detail?: string; portrait?: ReactNode; children?: ReactNode;
}) {
  return (
    <article className={s.card} data-edition={edition}>
      <div className={s.face}>
        <div className={s.title}>
          <span>{edition}</span>
          <span aria-hidden className={s.sparkles}>✦ ✦ ✦</span>
        </div>
        <div className={s.art} aria-hidden>
          {portrait ?? <Sprite name={name} edition={edition} />}
        </div>
        <div className={s.copy}>
          <h3 translate="no">{name}</h3>
          {detail && <div className={s.detail} translate={/Member|Alumni/.test(edition) ? "no" : undefined}>{detail}</div>}
          {edition.startsWith("Honorary") && <small className={s.honor}>Recognized for contributions to ACCESS</small>}
          {children}
        </div>
        <div className={s.seal}><span translate="no">ACCESS</span><span>{finishes[edition]}</span></div>
      </div>
    </article>
  );
}
